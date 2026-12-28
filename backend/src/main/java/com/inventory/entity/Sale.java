package com.inventory.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "sales")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Sale extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "invoice_number", nullable = false, unique = true, length = 60)
    private String invoiceNumber;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "customer_id")
    private Customer customer;

    @Builder.Default
    @Column(name = "customer_name", nullable = false, length = 150)
    private String customerName = "Walk-in Customer";

    @Column(name = "sale_date", nullable = false)
    private Instant saleDate;

    @Builder.Default
    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal subtotal = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "discount_amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "gst_amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal gstAmount = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "total_amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal totalAmount = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "cost_of_goods", nullable = false, precision = 14, scale = 2)
    private BigDecimal costOfGoods = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "profit_amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal profitAmount = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "payment_method", nullable = false, length = 30)
    private String paymentMethod = "CASH";

    @Builder.Default
    @Column(name = "payment_status", nullable = false, length = 25)
    private String paymentStatus = "PAID";

    @Builder.Default
    @Column(name = "order_status", nullable = false, length = 25)
    private String orderStatus = "COMPLETED";

    @Column(columnDefinition = "TEXT")
    private String notes;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @Column(name = "idempotency_key", unique = true, length = 128)
    private String idempotencyKey;

    @Builder.Default
    @Column(name = "is_sample", nullable = false)
    private boolean isSample = false;

    @Builder.Default
    @OneToMany(mappedBy = "sale", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<SaleItem> items = new ArrayList<>();
}
