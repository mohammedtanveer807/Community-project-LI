package com.inventory.service;

import com.inventory.entity.*;
import com.inventory.exception.BusinessException;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InventoryService {

    private final ProductRepository productRepository;
    private final InventoryTransactionRepository transactionRepository;
    private final NotificationRepository notificationRepository;
    private final BusinessSettingsRepository settingsRepository;

    @Transactional
    public Product adjustStock(UUID productId, String type, int quantity, String reason,
                               BigDecimal unitCost, String refType, UUID refId, User actor) {
        if (quantity <= 0) {
            throw new BusinessException("Quantity must be greater than zero");
        }
        Product product = productRepository.findByIdForUpdate(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        boolean allowNegative = settingsRepository.findAll().stream()
                .findFirst()
                .map(BusinessSettings::isAllowNegativeStock)
                .orElse(false);

        int previous = product.getCurrentStock();
        int delta;
        switch (type.toUpperCase()) {
            case "STOCK_IN", "PURCHASE", "RETURN" -> delta = quantity;
            case "STOCK_OUT", "SALE", "DAMAGED", "EXPIRED", "TRANSFER" -> delta = -quantity;
            case "ADJUSTMENT" -> delta = quantity - previous;
            default -> throw new BusinessException("Invalid inventory transaction type: " + type);
        }

        int updated = previous + delta;
        if (updated < 0 && !allowNegative) {
            throw new BusinessException("Insufficient stock for " + product.getName()
                    + " (Available: " + previous + ", Requested: " + quantity + ")");
        }

        product.setCurrentStock(Math.max(0, updated));
        if ("DAMAGED".equalsIgnoreCase(type)) {
            product.setDamagedStock(product.getDamagedStock() + quantity);
        }
        product = productRepository.save(product);

        InventoryTransaction tx = InventoryTransaction.builder()
                .product(product)
                .transactionType(type.toUpperCase())
                .quantityChange(delta)
                .previousStock(previous)
                .newStock(product.getCurrentStock())
                .unitCost(unitCost != null ? unitCost : product.getPurchasePrice())
                .referenceType(refType)
                .referenceId(refId)
                .reason(reason)
                .createdBy(actor)
                .build();
        transactionRepository.save(tx);

        checkAndCreateStockAlert(product);
        return product;
    }

    @Transactional
    public void checkAndCreateStockAlert(Product product) {
        if (product.getCurrentStock() == 0) {
            if (!notificationRepository.existsByProductIdAndTypeAndIsReadFalseAndResolvedFalse(product.getId(), "OUT_OF_STOCK")) {
                notificationRepository.save(Notification.builder()
                        .type("OUT_OF_STOCK")
                        .severity("CRITICAL")
                        .title("Out of Stock: " + product.getName())
                        .message("Current stock is 0 " + product.getUnit() + " (Minimum level: " + product.getMinStockLevel() + "). Reorder immediately.")
                        .product(product)
                        .build());
            }
        } else if (product.getCurrentStock() <= product.getMinStockLevel()) {
            if (!notificationRepository.existsByProductIdAndTypeAndIsReadFalseAndResolvedFalse(product.getId(), "LOW_STOCK")) {
                int recommended = Math.max(product.getMinStockLevel() * 2 - product.getCurrentStock(), 10);
                notificationRepository.save(Notification.builder()
                        .type("LOW_STOCK")
                        .severity("WARNING")
                        .title("Low Stock: " + product.getName())
                        .message("Only " + product.getCurrentStock() + " " + product.getUnit() + " remaining (Minimum level: " + product.getMinStockLevel() + "). Recommended restock: " + recommended + ".")
                        .product(product)
                        .build());
            }
        }
    }
}
