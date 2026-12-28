package com.inventory.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.inventory.dto.ApiResponse;
import com.inventory.entity.Sale;
import com.inventory.repository.SaleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.Map;
import java.util.Optional;

/**
 * Payment gateway webhook endpoint with HMAC-SHA256 signature verification,
 * invoice reconciliation, currency/amount validation, and idempotent duplicate handling.
 */
@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentWebhookController {

    private final SaleRepository saleRepository;
    private final ObjectMapper objectMapper;

    @Value("${app.payment.webhook-secret:}")
    private String webhookSecret;

    @PostMapping("/webhook")
    @Transactional
    public ResponseEntity<ApiResponse<Map<String, Object>>> handleWebhook(
            @RequestHeader(value = "X-Webhook-Signature", required = false) String signature,
            @RequestBody String rawPayload) {

        if (webhookSecret == null || webhookSecret.isBlank()) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(ApiResponse.error("Payment gateway webhook secret is not configured."));
        }
        if (signature == null || signature.isBlank()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Missing webhook signature."));
        }

        String expected = computeHmacSha256(rawPayload, webhookSecret);
        boolean valid = MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.UTF_8),
                signature.trim().toLowerCase().getBytes(StandardCharsets.UTF_8));

        if (!valid) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Invalid webhook signature."));
        }

        try {
            JsonNode root = objectMapper.readTree(rawPayload);
            String invoiceNumber = root.path("invoiceNumber").asText("").trim();
            String status = root.path("status").asText("").trim().toUpperCase();
            String currency = root.path("currency").asText("INR").trim().toUpperCase();
            String amountStr = root.path("amount").asText("");

            if (invoiceNumber.isEmpty() || amountStr.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.ok("Webhook signature verified", Map.of("verified", true, "reconciled", false)));
            }
            if (!"INR".equals(currency)) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("Unsupported currency in payment webhook."));
            }

            Optional<Sale> saleOpt = saleRepository.findByInvoiceNumber(invoiceNumber);
            if (saleOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Referenced invoice not found."));
            }

            Sale sale = saleOpt.get();
            if ("PAID".equalsIgnoreCase(sale.getPaymentStatus())) {
                // Idempotent handling of duplicate webhook deliveries
                return ResponseEntity.ok(ApiResponse.ok("Duplicate webhook ignored", Map.of(
                        "verified", true,
                        "invoiceNumber", invoiceNumber,
                        "paymentStatus", "PAID",
                        "duplicate", true
                )));
            }

            BigDecimal paidAmount = new BigDecimal(amountStr).setScale(2, RoundingMode.HALF_UP);
            BigDecimal expectedAmount = sale.getTotalAmount().setScale(2, RoundingMode.HALF_UP);
            if (paidAmount.compareTo(expectedAmount) != 0) {
                return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                        .body(ApiResponse.error("Payment amount does not match invoice total."));
            }

            if ("CAPTURED".equals(status) || "PAID".equals(status) || "SUCCESS".equals(status)) {
                sale.setPaymentStatus("PAID");
                saleRepository.save(sale);
            }

            return ResponseEntity.ok(ApiResponse.ok("Webhook verified and reconciled", Map.of(
                    "verified", true,
                    "invoiceNumber", invoiceNumber,
                    "paymentStatus", sale.getPaymentStatus()
            )));
        } catch (Exception ex) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Malformed webhook payload."));
        }
    }

    private String computeHmacSha256(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] digest = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to compute HMAC signature", ex);
        }
    }
}
