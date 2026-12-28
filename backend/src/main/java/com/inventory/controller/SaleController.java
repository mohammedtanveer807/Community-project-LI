package com.inventory.controller;

import com.inventory.dto.ApiResponse;
import com.inventory.entity.Invoice;
import com.inventory.entity.ProductReturn;
import com.inventory.entity.Sale;
import com.inventory.entity.User;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.InvoiceRepository;
import com.inventory.repository.SaleRepository;
import com.inventory.repository.UserRepository;
import com.inventory.service.SaleService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/sales")
@RequiredArgsConstructor
public class SaleController {

    private final SaleRepository saleRepository;
    private final InvoiceRepository invoiceRepository;
    private final SaleService saleService;
    private final UserRepository userRepository;

    public record ReturnRequest(UUID productId, int quantity, String reason, boolean restock) {}

    @GetMapping
    public ApiResponse<Page<Sale>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 100);
        return ApiResponse.ok(saleRepository.findAllByOrderBySaleDateDesc(PageRequest.of(safePage, safeSize)));
    }

    @GetMapping("/{id}")
    public ApiResponse<Sale> get(@PathVariable UUID id) {
        return ApiResponse.ok(saleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sale not found")));
    }

    @GetMapping("/{id}/invoice")
    public ApiResponse<Invoice> getInvoice(@PathVariable UUID id) {
        return ApiResponse.ok(invoiceRepository.findBySaleId(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found")));
    }

    @PostMapping
    public ApiResponse<Sale> create(
            @RequestBody SaleService.CreateSaleRequest req,
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
            Authentication auth) {
        User actor = userRepository.findByEmail(auth.getName()).orElse(null);
        return ApiResponse.ok("Invoice created successfully", saleService.createSale(req, actor, idempotencyKey));
    }

    @PostMapping("/{id}/return")
    public ApiResponse<ProductReturn> returnSale(@PathVariable UUID id, @RequestBody ReturnRequest req, Authentication auth) {
        User actor = userRepository.findByEmail(auth.getName()).orElse(null);
        return ApiResponse.ok("Return processed",
                saleService.processReturn(id, req.productId(), req.quantity(), req.reason(), req.restock(), actor));
    }
}
