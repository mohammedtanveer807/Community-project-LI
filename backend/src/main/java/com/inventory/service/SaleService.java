package com.inventory.service;

import com.inventory.entity.*;
import com.inventory.exception.BusinessException;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.Year;
import java.util.*;

@Service
@RequiredArgsConstructor
public class SaleService {

    private final SaleRepository saleRepository;
    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final PaymentRepository paymentRepository;
    private final InvoiceRepository invoiceRepository;
    private final ProductReturnRepository returnRepository;
    private final BusinessSettingsRepository settingsRepository;
    private final InventoryService inventoryService;

    public record SaleItemRequest(UUID productId, int quantity, BigDecimal discountAmount) {}
    public record PaymentSplitRequest(String method, BigDecimal amount, String referenceNo) {}
    public record CreateSaleRequest(
            UUID customerId,
            String customerName,
            List<SaleItemRequest> items,
            BigDecimal discountAmount,
            String paymentMethod,
            String paymentStatus,
            List<PaymentSplitRequest> splits,
            String notes
    ) {}

    @Transactional
    public Sale createSale(CreateSaleRequest req, User actor) {
        return createSale(req, actor, null);
    }

    @Transactional
    public Sale createSale(CreateSaleRequest req, User actor, String idempotencyKey) {
        String cleanKey = (idempotencyKey != null && !idempotencyKey.isBlank())
                ? idempotencyKey.trim().substring(0, Math.min(idempotencyKey.trim().length(), 128))
                : null;
        if (cleanKey != null) {
            Optional<Sale> existing = saleRepository.findByIdempotencyKey(cleanKey);
            if (existing.isPresent()) {
                return existing.get();
            }
        }
        if (req.items() == null || req.items().isEmpty()) {
            throw new BusinessException("Cannot create an invoice with no items");
        }

        Customer customer = null;
        String customerName = (req.customerName() != null && !req.customerName().isBlank())
                ? req.customerName().trim() : "Walk-in Customer";
        if (req.customerId() != null) {
            customer = customerRepository.findById(req.customerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));
            customerName = customer.getFullName();
        }

        BusinessSettings settings = settingsRepository.findAll().stream().findFirst().orElse(
                BusinessSettings.builder()
                        .businessName("StockPulse Retail Mart")
                        .address("Bengaluru")
                        .invoicePrefix("INV")
                        .build()
        );

        String invoiceNo = generateInvoiceNumber(settings.getInvoicePrefix());
        Instant now = Instant.now();

        String requestedMethod = req.paymentMethod() != null ? req.paymentMethod().toUpperCase() : "CASH";
        if (!Set.of("CASH", "UPI", "CARD", "BANK_TRANSFER", "SPLIT").contains(requestedMethod)) {
            throw new BusinessException("Unsupported payment method: " + requestedMethod);
        }
        // SECURITY FIX: Never trust client-supplied paymentStatus="PAID" for remote/digital methods.
        // Non-cash payments remain PENDING until verified by the backend payment webhook or authorized reconciliation.
        String serverPaymentStatus = "CASH".equals(requestedMethod) ? "PAID" : "PENDING";

        Sale sale = Sale.builder()
                .invoiceNumber(invoiceNo)
                .customer(customer)
                .customerName(customerName)
                .saleDate(now)
                .paymentMethod(requestedMethod)
                .paymentStatus(serverPaymentStatus)
                .orderStatus("COMPLETED")
                .notes(req.notes())
                .createdBy(actor)
                .idempotencyKey(cleanKey)
                .isSample(false)
                .build();

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal totalGst = BigDecimal.ZERO;
        BigDecimal totalCogs = BigDecimal.ZERO;
        BigDecimal itemDiscounts = BigDecimal.ZERO;

        List<SaleItem> saleItems = new ArrayList<>();
        for (SaleItemRequest itemReq : req.items()) {
            if (itemReq.quantity() <= 0) {
                throw new BusinessException("Item quantity must be positive");
            }
            Product product = productRepository.findByIdForUpdate(itemReq.productId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + itemReq.productId()));

            // Backend-authoritative pricing & calculations
            BigDecimal qty = BigDecimal.valueOf(itemReq.quantity());
            BigDecimal lineSub = product.getSellingPrice().multiply(qty);
            BigDecimal lineDisc = itemReq.discountAmount() != null ? itemReq.discountAmount().max(BigDecimal.ZERO) : BigDecimal.ZERO;
            BigDecimal taxable = lineSub.subtract(lineDisc).max(BigDecimal.ZERO);
            BigDecimal lineGst = taxable.multiply(product.getGstRate())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            BigDecimal lineTotal = taxable.add(lineGst);
            BigDecimal lineCost = product.getPurchasePrice().multiply(qty);

            subtotal = subtotal.add(lineSub);
            itemDiscounts = itemDiscounts.add(lineDisc);
            totalGst = totalGst.add(lineGst);
            totalCogs = totalCogs.add(lineCost);

            saleItems.add(SaleItem.builder()
                    .sale(sale)
                    .product(product)
                    .productName(product.getName())
                    .sku(product.getSku())
                    .quantity(itemReq.quantity())
                    .unitPrice(product.getSellingPrice())
                    .costPrice(product.getPurchasePrice())
                    .discountAmount(lineDisc)
                    .gstRate(product.getGstRate())
                    .gstAmount(lineGst)
                    .totalAmount(lineTotal)
                    .build());
        }

        BigDecimal orderDiscount = req.discountAmount() != null ? req.discountAmount().max(BigDecimal.ZERO) : BigDecimal.ZERO;
        BigDecimal totalDiscount = itemDiscounts.add(orderDiscount);
        // SECURITY FIX: Prevent unauthorized excessive discounts (>10% requires MANAGER/ADMIN/SUPER_ADMIN)
        BigDecimal maxAllowedWithoutApproval = subtotal.multiply(new BigDecimal("0.10"));
        boolean isApprover = actor != null && actor.getRole() != null
                && Set.of("SUPER_ADMIN", "ADMIN", "MANAGER").contains(actor.getRole().getName().toUpperCase());
        if (totalDiscount.compareTo(subtotal) > 0) {
            throw new BusinessException("Discount cannot exceed invoice subtotal");
        }
        if (totalDiscount.compareTo(maxAllowedWithoutApproval) > 0 && !isApprover) {
            throw new BusinessException("Discounts above 10% require Manager or Administrator approval");
        }
        BigDecimal grandTotal = subtotal.subtract(totalDiscount).add(totalGst).max(BigDecimal.ZERO)
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal netRevenue = subtotal.subtract(totalDiscount).max(BigDecimal.ZERO);
        BigDecimal profit = netRevenue.subtract(totalCogs).setScale(2, RoundingMode.HALF_UP);

        sale.setSubtotal(subtotal.setScale(2, RoundingMode.HALF_UP));
        sale.setDiscountAmount(totalDiscount.setScale(2, RoundingMode.HALF_UP));
        sale.setGstAmount(totalGst.setScale(2, RoundingMode.HALF_UP));
        sale.setTotalAmount(grandTotal);
        sale.setCostOfGoods(totalCogs.setScale(2, RoundingMode.HALF_UP));
        sale.setProfitAmount(profit);
        sale.setItems(saleItems);
        sale = saleRepository.save(sale);

        // Deduct inventory atomically
        for (SaleItem item : sale.getItems()) {
            inventoryService.adjustStock(
                    item.getProduct().getId(),
                    "SALE",
                    item.getQuantity(),
                    "Invoice " + invoiceNo,
                    item.getCostPrice(),
                    "SALE",
                    sale.getId(),
                    actor
            );
        }

        // Save payment(s) with strict server-side amount reconciliation
        if (req.splits() != null && !req.splits().isEmpty()) {
            BigDecimal splitSum = BigDecimal.ZERO;
            for (PaymentSplitRequest split : req.splits()) {
                if (split.amount() == null || split.amount().compareTo(BigDecimal.ZERO) <= 0) {
                    throw new BusinessException("Each split payment amount must be positive");
                }
                splitSum = splitSum.add(split.amount());
            }
            if (splitSum.setScale(2, RoundingMode.HALF_UP).compareTo(grandTotal) != 0) {
                throw new BusinessException("Split payment total (" + splitSum + ") must exactly match invoice total (" + grandTotal + ")");
            }
            for (PaymentSplitRequest split : req.splits()) {
                paymentRepository.save(Payment.builder()
                        .sale(sale)
                        .paymentType("SALE_PAYMENT")
                        .method(split.method().toUpperCase())
                        .amount(split.amount().setScale(2, RoundingMode.HALF_UP))
                        .referenceNo(split.referenceNo())
                        .paidAt(now)
                        .build());
            }
        } else {
            paymentRepository.save(Payment.builder()
                    .sale(sale)
                    .paymentType("SALE_PAYMENT")
                    .method(sale.getPaymentMethod().equals("SPLIT") ? "CASH" : sale.getPaymentMethod())
                    .amount(grandTotal)
                    .referenceNo("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                    .paidAt(now)
                    .build());
        }

        // Create invoice snapshot
        invoiceRepository.save(Invoice.builder()
                .invoiceNumber(invoiceNo)
                .sale(sale)
                .businessName(settings.getBusinessName())
                .businessAddress(settings.getAddress())
                .businessGstin(settings.getGstin())
                .customerName(customerName)
                .customerPhone(customer != null ? customer.getPhone() : null)
                .customerAddress(customer != null ? customer.getAddress() : null)
                .customerGstin(customer != null ? customer.getGstin() : null)
                .subtotal(sale.getSubtotal())
                .discountAmount(sale.getDiscountAmount())
                .gstAmount(sale.getGstAmount())
                .grandTotal(grandTotal)
                .paymentStatus(sale.getPaymentStatus())
                .issuedAt(now)
                .build());

        // Update customer totals
        if (customer != null) {
            customer.setTotalPurchases(customer.getTotalPurchases().add(grandTotal));
            customer.setTotalOrders(customer.getTotalOrders() + 1);
            customerRepository.save(customer);
        }

        return sale;
    }

    @Transactional
    public ProductReturn processReturn(UUID saleId, UUID productId, int quantity, String reason, boolean restock, User actor) {
        Sale sale = saleRepository.findById(saleId)
                .orElseThrow(() -> new ResourceNotFoundException("Sale not found"));
        SaleItem saleItem = sale.getItems().stream()
                .filter(i -> i.getProduct().getId().equals(productId))
                .findFirst()
                .orElseThrow(() -> new BusinessException("Product not found in this invoice"));

        int returnable = saleItem.getQuantity() - saleItem.getReturnedQuantity();
        if (quantity <= 0 || quantity > returnable) {
            throw new BusinessException("Invalid return quantity. Returnable: " + returnable);
        }

        BigDecimal perUnitTotal = saleItem.getTotalAmount()
                .divide(BigDecimal.valueOf(saleItem.getQuantity()), 2, RoundingMode.HALF_UP);
        BigDecimal refundAmount = perUnitTotal.multiply(BigDecimal.valueOf(quantity));

        saleItem.setReturnedQuantity(saleItem.getReturnedQuantity() + quantity);
        boolean allReturned = sale.getItems().stream().allMatch(i -> i.getReturnedQuantity() >= i.getQuantity());
        sale.setOrderStatus(allReturned ? "RETURNED" : "PARTIAL_RETURN");
        if (allReturned) sale.setPaymentStatus("REFUNDED");
        saleRepository.save(sale);

        if (restock) {
            inventoryService.adjustStock(productId, "RETURN", quantity,
                    "Return for " + sale.getInvoiceNumber() + (reason != null ? " - " + reason : ""),
                    saleItem.getCostPrice(), "RETURN", saleId, actor);
        }

        ProductReturn productReturn = ProductReturn.builder()
                .sale(sale)
                .saleItem(saleItem)
                .product(saleItem.getProduct())
                .quantity(quantity)
                .refundAmount(refundAmount)
                .reason(reason)
                .restocked(restock)
                .processedBy(actor)
                .returnedAt(Instant.now())
                .build();
        return returnRepository.save(productReturn);
    }

    private static final java.security.SecureRandom SECURE_RANDOM = new java.security.SecureRandom();

    private String generateInvoiceNumber(String prefix) {
        String base = (prefix != null && !prefix.isBlank() ? prefix : "INV") + "-" + Year.now().getValue() + "-";
        for (int attempt = 0; attempt < 20; attempt++) {
            String candidate = base + String.format("%06d", SECURE_RANDOM.nextInt(1_000_000));
            if (!saleRepository.existsByInvoiceNumber(candidate)) {
                return candidate;
            }
        }
        return base + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}
