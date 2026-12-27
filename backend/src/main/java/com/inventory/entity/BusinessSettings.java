package com.inventory.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "business_settings")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BusinessSettings extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "business_name", nullable = false, length = 180)
    private String businessName;

    @Column(length = 220)
    private String tagline;

    @Column(columnDefinition = "TEXT")
    private String address;

    @Column(length = 30)
    private String phone;

    @Column(length = 160)
    private String email;

    @Column(length = 25)
    private String gstin;

    @Builder.Default
    @Column(name = "currency_symbol", nullable = false, length = 10)
    private String currencySymbol = "₹";

    @Builder.Default
    @Column(name = "currency_code", nullable = false, length = 10)
    private String currencyCode = "INR";

    @Builder.Default
    @Column(name = "default_gst_rate", nullable = false, precision = 5, scale = 2)
    private BigDecimal defaultGstRate = new BigDecimal("18.00");

    @Builder.Default
    @Column(name = "invoice_prefix", nullable = false, length = 20)
    private String invoicePrefix = "INV";

    @Builder.Default
    @Column(name = "allow_negative_stock", nullable = false)
    private boolean allowNegativeStock = false;

    @Builder.Default
    @Column(name = "low_stock_notifications", nullable = false)
    private boolean lowStockNotifications = true;
}
