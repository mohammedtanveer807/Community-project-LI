package com.inventory.controller;

import com.inventory.dto.ApiResponse;
import com.inventory.entity.Purchase;
import com.inventory.entity.User;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.PurchaseRepository;
import com.inventory.repository.UserRepository;
import com.inventory.service.PurchaseService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/purchases")
@RequiredArgsConstructor
public class PurchaseController {

    private final PurchaseRepository purchaseRepository;
    private final PurchaseService purchaseService;
    private final UserRepository userRepository;

    @GetMapping
    public ApiResponse<List<Purchase>> list() {
        return ApiResponse.ok(purchaseRepository.findAllByOrderByPurchaseDateDesc());
    }

    @GetMapping("/{id}")
    public ApiResponse<Purchase> get(@PathVariable UUID id) {
        return ApiResponse.ok(purchaseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found")));
    }

    @PostMapping
    public ApiResponse<Purchase> create(@RequestBody PurchaseService.CreatePurchaseRequest req, Authentication auth) {
        User actor = userRepository.findByEmail(auth.getName()).orElse(null);
        return ApiResponse.ok("Purchase order created", purchaseService.createPurchase(req, actor));
    }

    @PostMapping("/{id}/receive")
    public ApiResponse<Purchase> receive(@PathVariable UUID id, Authentication auth) {
        User actor = userRepository.findByEmail(auth.getName()).orElse(null);
        return ApiResponse.ok("Purchase stock received", purchaseService.markReceived(id, actor));
    }
}
