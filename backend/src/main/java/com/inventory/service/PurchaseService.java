package com.inventory.service;

import com.inventory.entity.*;
import com.inventory.exception.BusinessException;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.ProductRepository;
import com.inventory.repository.PurchaseRepository;
import com.inventory.repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.Year;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PurchaseService {

    private final PurchaseRepository purchaseRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final InventoryService inventoryService;

    public record PurchaseItemRequest(UUID productId, int quantity, BigDecimal unitPrice, BigDecimal gstRate) {}
    public record CreatePurchaseRequest(
            UUID supplierId,
            String supplierInvoiceNo,
            LocalDate purchaseDate,
            List<PurchaseItemRequest> items,
            BigDecimal discountAmount,
            String paymentStatus,
            boolean markReceived,
            String notes
    ) {}

    @Transactional
    public Purchase createPurchase(CreatePurchaseRequest req, User actor) {
        Supplier supplier = supplierRepository.findById(req.supplierId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found"));
        if (req.items() == null || req.items().isEmpty()) {
            throw new BusinessException("Purchase order must contain at least one product");
        }

        String poNumber = "PO-" + Year.now().getValue() + "-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase();
        Purchase purchase = Purchase.builder()
                .purchaseNumber(poNumber)
                .supplierInvoiceNo(req.supplierInvoiceNo())
                .supplier(supplier)
                .purchaseDate(req.purchaseDate() != null ? req.purchaseDate() : LocalDate.now())
                .paymentStatus(req.paymentStatus() != null ? req.paymentStatus().toUpperCase() : "PENDING")
                .status(req.markReceived() ? "RECEIVED" : "ORDERED")
                .notes(req.notes())
                .createdBy(actor)
                .receivedAt(req.markReceived() ? Instant.now() : null)
                .build();

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal totalGst = BigDecimal.ZERO;
        List<PurchaseItem> items = new ArrayList<>();

        for (PurchaseItemRequest itemReq : req.items()) {
            Product product = productRepository.findById(itemReq.productId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
            BigDecimal price = itemReq.unitPrice() != null ? itemReq.unitPrice() : product.getPurchasePrice();
            BigDecimal gstRate = itemReq.gstRate() != null ? itemReq.gstRate() : product.getGstRate();
            BigDecimal lineSub = price.multiply(BigDecimal.valueOf(itemReq.quantity()));
            BigDecimal lineGst = lineSub.multiply(gstRate).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

            subtotal = subtotal.add(lineSub);
            totalGst = totalGst.add(lineGst);

            items.add(PurchaseItem.builder()
                    .purchase(purchase)
                    .product(product)
                    .quantity(itemReq.quantity())
                    .unitPrice(price)
                    .gstRate(gstRate)
                    .gstAmount(lineGst)
                    .totalAmount(lineSub.add(lineGst))
                    .build());
        }

        BigDecimal discount = req.discountAmount() != null ? req.discountAmount().max(BigDecimal.ZERO) : BigDecimal.ZERO;
        purchase.setSubtotal(subtotal.setScale(2, RoundingMode.HALF_UP));
        purchase.setGstAmount(totalGst.setScale(2, RoundingMode.HALF_UP));
        purchase.setDiscountAmount(discount.setScale(2, RoundingMode.HALF_UP));
        purchase.setTotalAmount(subtotal.subtract(discount).add(totalGst).max(BigDecimal.ZERO));
        purchase.setItems(items);
        purchase = purchaseRepository.save(purchase);

        if (req.markReceived()) {
            for (PurchaseItem item : purchase.getItems()) {
                inventoryService.adjustStock(item.getProduct().getId(), "PURCHASE", item.getQuantity(),
                        "Purchase " + poNumber + " received", item.getUnitPrice(), "PURCHASE", purchase.getId(), actor);
            }
        }
        return purchase;
    }

    @Transactional
    public Purchase markReceived(UUID purchaseId, User actor) {
        Purchase purchase = purchaseRepository.findById(purchaseId)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found"));
        if ("RECEIVED".equalsIgnoreCase(purchase.getStatus())) {
            throw new BusinessException("Purchase order has already been received");
        }
        purchase.setStatus("RECEIVED");
        purchase.setReceivedAt(Instant.now());
        purchase = purchaseRepository.save(purchase);

        for (PurchaseItem item : purchase.getItems()) {
            inventoryService.adjustStock(item.getProduct().getId(), "PURCHASE", item.getQuantity(),
                    "Purchase " + purchase.getPurchaseNumber() + " received", item.getUnitPrice(),
                    "PURCHASE", purchase.getId(), actor);
        }
        return purchase;
    }
}
