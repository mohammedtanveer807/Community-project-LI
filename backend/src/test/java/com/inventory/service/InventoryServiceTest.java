package com.inventory.service;

import com.inventory.entity.BusinessSettings;
import com.inventory.entity.Category;
import com.inventory.entity.Product;
import com.inventory.exception.BusinessException;
import com.inventory.repository.BusinessSettingsRepository;
import com.inventory.repository.InventoryTransactionRepository;
import com.inventory.repository.NotificationRepository;
import com.inventory.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class InventoryServiceTest {

    @Mock private ProductRepository productRepository;
    @Mock private InventoryTransactionRepository transactionRepository;
    @Mock private NotificationRepository notificationRepository;
    @Mock private BusinessSettingsRepository settingsRepository;

    @InjectMocks private InventoryService inventoryService;

    @Test
    void stockOutPreventsNegativeStockWhenDisabled() {
        UUID id = UUID.randomUUID();
        Product product = Product.builder()
                .id(id).name("Test Rice").sku("TST-01")
                .category(Category.builder().name("Groceries").build())
                .purchasePrice(BigDecimal.valueOf(100))
                .sellingPrice(BigDecimal.valueOf(150))
                .currentStock(3).minStockLevel(5).unit("bag")
                .build();

        when(productRepository.findById(id)).thenReturn(Optional.of(product));
        when(settingsRepository.findAll()).thenReturn(List.of(BusinessSettings.builder().allowNegativeStock(false).build()));

        assertThrows(BusinessException.class, () ->
                inventoryService.adjustStock(id, "STOCK_OUT", 5, "Sale", null, "SALE", null, null));
    }

    @Test
    void stockInUpdatesBalanceAndRecordsTransaction() {
        UUID id = UUID.randomUUID();
        Product product = Product.builder()
                .id(id).name("Test Oil").sku("TST-02")
                .category(Category.builder().name("Groceries").build())
                .purchasePrice(BigDecimal.valueOf(200))
                .sellingPrice(BigDecimal.valueOf(260))
                .currentStock(10).minStockLevel(5).unit("jar")
                .build();

        when(productRepository.findById(id)).thenReturn(Optional.of(product));
        when(settingsRepository.findAll()).thenReturn(List.of());
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        Product updated = inventoryService.adjustStock(id, "STOCK_IN", 15, "Restock", null, "MANUAL", null, null);
        assertEquals(25, updated.getCurrentStock());
        verify(transactionRepository, times(1)).save(any());
    }
}
