package com.inventory.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "cash_registers")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CashRegister extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cashier_id")
    private User cashier;

    @Column(name = "cashier_name", nullable = false, length = 120)
    private String cashierName;

    @Builder.Default
    @Column(name = "opening_cash", nullable = false, precision = 14, scale = 2)
    private BigDecimal openingCash = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "cash_sales", nullable = false, precision = 14, scale = 2)
    private BigDecimal cashSales = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "upi_sales", nullable = false, precision = 14, scale = 2)
    private BigDecimal upiSales = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "card_sales", nullable = false, precision = 14, scale = 2)
    private BigDecimal cardSales = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "cash_expenses", nullable = false, precision = 14, scale = 2)
    private BigDecimal cashExpenses = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "cash_refunds", nullable = false, precision = 14, scale = 2)
    private BigDecimal cashRefunds = BigDecimal.ZERO;

    @Builder.Default
    @Column(name = "expected_cash", nullable = false, precision = 14, scale = 2)
    private BigDecimal expectedCash = BigDecimal.ZERO;

    @Column(name = "actual_cash", precision = 14, scale = 2)
    private BigDecimal actualCash;

    @Column(name = "cash_difference", precision = 14, scale = 2)
    private BigDecimal cashDifference;

    @Column(name = "closing_balance", precision = 14, scale = 2)
    private BigDecimal closingBalance;

    @Builder.Default
    @Column(nullable = false, length = 20)
    private String status = "OPEN";

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Builder.Default
    @Column(name = "opened_at", nullable = false)
    private Instant openedAt = Instant.now();

    @Column(name = "closed_at")
    private Instant closedAt;
}
