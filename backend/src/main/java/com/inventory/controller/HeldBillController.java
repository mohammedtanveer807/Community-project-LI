package com.inventory.controller;

import com.inventory.dto.ApiResponse;
import com.inventory.entity.Customer;
import com.inventory.entity.HeldBill;
import com.inventory.entity.User;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.CustomerRepository;
import com.inventory.repository.HeldBillRepository;
import com.inventory.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/held-bills")
@RequiredArgsConstructor
public class HeldBillController {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final HeldBillRepository heldBillRepository;
    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;

    public record HoldBillRequest(UUID customerId, String cartJson, BigDecimal discountAmount, String notes) {}

    @GetMapping
    public ApiResponse<List<HeldBill>> list() {
        return ApiResponse.ok(heldBillRepository.findAllByOrderByCreatedAtDesc());
    }

    @PostMapping
    public ApiResponse<HeldBill> create(@RequestBody HoldBillRequest req, Authentication auth) {
        User cashier = userRepository.findByEmail(auth.getName()).orElse(null);
        Customer customer = req.customerId() != null
                ? customerRepository.findById(req.customerId()).orElse(null)
                : null;
        String ref = "HOLD-" + String.format("%06d", RANDOM.nextInt(1_000_000));
        HeldBill bill = HeldBill.builder()
                .holdRef(ref)
                .cashier(cashier)
                .customer(customer)
                .cartJson(req.cartJson() != null ? req.cartJson() : "[]")
                .discountAmount(req.discountAmount() != null ? req.discountAmount().max(BigDecimal.ZERO) : BigDecimal.ZERO)
                .notes(req.notes())
                .createdAt(Instant.now())
                .build();
        return ApiResponse.ok("Bill placed on hold", heldBillRepository.save(bill));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        HeldBill existing = heldBillRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Held bill not found"));
        heldBillRepository.delete(existing);
        return ApiResponse.ok("Held bill released", null);
    }
}
