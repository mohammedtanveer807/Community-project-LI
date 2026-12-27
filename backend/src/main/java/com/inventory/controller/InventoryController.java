package com.inventory.controller;

import com.inventory.dto.ApiResponse;
import com.inventory.entity.InventoryTransaction;
import com.inventory.entity.Product;
import com.inventory.entity.User;
import com.inventory.repository.InventoryTransactionRepository;
import com.inventory.repository.ProductRepository;
import com.inventory.repository.UserRepository;
import com.inventory.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final ProductRepository productRepository;
    private final InventoryTransactionRepository transactionRepository;
    private final InventoryService inventoryService;
    private final UserRepository userRepository;

    public record StockRequest(UUID productId, int quantity, String reason, BigDecimal unitCost) {}

    @GetMapping
    public ApiResponse<List<Product>> inventory() {
        return ApiResponse.ok(productRepository.findByActiveTrueOrderByNameAsc());
    }

    @GetMapping("/low-stock")
    public ApiResponse<List<Product>> lowStock() {
        return ApiResponse.ok(productRepository.findLowStockProducts());
    }

    @GetMapping("/transactions")
    public ApiResponse<Page<InventoryTransaction>> transactions(
            @RequestParam(required = false) UUID productId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 100);
        if (productId != null) {
            return ApiResponse.ok(transactionRepository.findByProductIdOrderByCreatedAtDesc(productId, PageRequest.of(safePage, safeSize)));
        }
        return ApiResponse.ok(transactionRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(safePage, safeSize)));
    }

    @PostMapping("/stock-in")
    public ApiResponse<Product> stockIn(@RequestBody StockRequest req, Authentication auth) {
        User actor = userRepository.findByEmail(auth.getName()).orElse(null);
        return ApiResponse.ok("Stock added",
                inventoryService.adjustStock(req.productId(), "STOCK_IN", req.quantity(), req.reason(), req.unitCost(), "MANUAL", null, actor));
    }

    @PostMapping("/stock-out")
    public ApiResponse<Product> stockOut(@RequestBody StockRequest req, Authentication auth) {
        User actor = userRepository.findByEmail(auth.getName()).orElse(null);
        return ApiResponse.ok("Stock deducted",
                inventoryService.adjustStock(req.productId(), "STOCK_OUT", req.quantity(), req.reason(), req.unitCost(), "MANUAL", null, actor));
    }

    @PostMapping("/adjust")
    public ApiResponse<Product> adjust(@RequestBody StockRequest req, @RequestParam(defaultValue = "ADJUSTMENT") String type, Authentication auth) {
        User actor = userRepository.findByEmail(auth.getName()).orElse(null);
        return ApiResponse.ok("Stock updated",
                inventoryService.adjustStock(req.productId(), type, req.quantity(), req.reason(), req.unitCost(), "MANUAL", null, actor));
    }
}
