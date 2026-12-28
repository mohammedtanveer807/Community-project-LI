package com.inventory.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "goods_received_notes")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class GoodsReceivedNote {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "grn_number", nullable = false, unique = true, length = 60)
    private String grnNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "purchase_id", nullable = false)
    private Purchase purchase;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "received_by")
    private User receivedBy;

    @Builder.Default
    @Column(name = "accepted_qty", nullable = false)
    private int acceptedQty = 0;

    @Builder.Default
    @Column(name = "damaged_qty", nullable = false)
    private int damagedQty = 0;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Builder.Default
    @Column(name = "received_at", nullable = false)
    private Instant receivedAt = Instant.now();
}
