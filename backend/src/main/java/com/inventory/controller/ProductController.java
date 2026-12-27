package com.inventory.controller;

import com.inventory.dto.ApiResponse;
import com.inventory.entity.Category;
import com.inventory.entity.Product;
import com.inventory.entity.Supplier;
import com.inventory.exception.BusinessException;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.CategoryRepository;
import com.inventory.repository.ProductRepository;
import com.inventory.repository.SupplierRepository;
import com.inventory.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final SupplierRepository supplierRepository;
    private final InventoryService inventoryService;

    public record ProductRequest(
            String name, String sku, String barcode, UUID categoryId, String brand,
            String description, BigDecimal purchasePrice, BigDecimal sellingPrice,
            BigDecimal gstRate, Integer currentStock, Integer minStockLevel,
            String unit, String imageUrl, UUID supplierId, LocalDate expiryDate
    ) {}

    @GetMapping
    public ApiResponse<Page<Product>> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) UUID categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        Sort sort = "asc".equalsIgnoreCase(sortDir) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        return ApiResponse.ok(productRepository.searchProducts(
                search == null || search.isBlank() ? null : search.trim(),
                categoryId,
                PageRequest.of(page, size, sort)));
    }

    @GetMapping("/{id}")
    public ApiResponse<Product> get(@PathVariable UUID id) {
        return ApiResponse.ok(productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found")));
    }

    @PostMapping
    public ApiResponse<Product> create(@RequestBody ProductRequest req) {
        if (req.name() == null || req.name().isBlank()) throw new BusinessException("Product name is required");
        String sku = (req.sku() == null || req.sku().isBlank())
                ? "SKU-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase()
                : req.sku().trim().toUpperCase();
        if (productRepository.existsBySku(sku)) {
            throw new BusinessException("SKU already exists: " + sku);
        }
        Category category = categoryRepository.findById(req.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        Supplier supplier = req.supplierId() != null ? supplierRepository.findById(req.supplierId()).orElse(null) : null;

        Product product = Product.builder()
                .name(req.name().trim())
                .sku(sku)
                .barcode(req.barcode())
                .category(category)
                .brand(req.brand())
                .description(req.description())
                .purchasePrice(req.purchasePrice() != null ? req.purchasePrice() : BigDecimal.ZERO)
                .sellingPrice(req.sellingPrice() != null ? req.sellingPrice() : BigDecimal.ZERO)
                .gstRate(req.gstRate() != null ? req.gstRate() : new BigDecimal("18.00"))
                .currentStock(req.currentStock() != null ? Math.max(0, req.currentStock()) : 0)
                .minStockLevel(req.minStockLevel() != null ? Math.max(0, req.minStockLevel()) : 10)
                .unit(req.unit() != null && !req.unit().isBlank() ? req.unit() : "pcs")
                .imageUrl(req.imageUrl())
                .supplier(supplier)
                .expiryDate(req.expiryDate())
                .active(true)
                .build();
        product = productRepository.save(product);
        inventoryService.checkAndCreateStockAlert(product);
        return ApiResponse.ok("Product created", product);
    }

    @PutMapping("/{id}")
    public ApiResponse<Product> update(@PathVariable UUID id, @RequestBody ProductRequest req) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        if (req.name() != null && !req.name().isBlank()) product.setName(req.name().trim());
        if (req.barcode() != null) product.setBarcode(req.barcode());
        if (req.brand() != null) product.setBrand(req.brand());
        if (req.description() != null) product.setDescription(req.description());
        if (req.purchasePrice() != null) product.setPurchasePrice(req.purchasePrice());
        if (req.sellingPrice() != null) product.setSellingPrice(req.sellingPrice());
        if (req.gstRate() != null) product.setGstRate(req.gstRate());
        if (req.minStockLevel() != null) product.setMinStockLevel(req.minStockLevel());
        if (req.unit() != null) product.setUnit(req.unit());
        if (req.imageUrl() != null) product.setImageUrl(req.imageUrl());
        if (req.expiryDate() != null) product.setExpiryDate(req.expiryDate());
        if (req.categoryId() != null) {
            product.setCategory(categoryRepository.findById(req.categoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found")));
        }
        if (req.supplierId() != null) {
            product.setSupplier(supplierRepository.findById(req.supplierId()).orElse(null));
        }
        product = productRepository.save(product);
        inventoryService.checkAndCreateStockAlert(product);
        return ApiResponse.ok("Product updated", product);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable UUID id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        product.setActive(false);
        productRepository.save(product);
        return ApiResponse.ok("Product deleted", null);
    }
}
