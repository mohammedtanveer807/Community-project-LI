package com.inventory.controller;

import com.inventory.dto.ApiResponse;
import com.inventory.entity.GoodsReceivedNote;
import com.inventory.entity.Purchase;
import com.inventory.entity.User;
import com.inventory.exception.BusinessException;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.GoodsReceivedNoteRepository;
import com.inventory.repository.PurchaseRepository;
import com.inventory.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/grn")
@RequiredArgsConstructor
public class GoodsReceivedNoteController {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final GoodsReceivedNoteRepository grnRepository;
    private final PurchaseRepository purchaseRepository;
    private final UserRepository userRepository;

    public record CreateGrnRequest(UUID purchaseId, int acceptedQty, int damagedQty, String notes) {}

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','MANAGER')")
    public ApiResponse<List<GoodsReceivedNote>> list() {
        return ApiResponse.ok(grnRepository.findAllByOrderByReceivedAtDesc());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','MANAGER')")
    @Transactional
    public ApiResponse<GoodsReceivedNote> record(@RequestBody CreateGrnRequest req, Authentication auth) {
        if (req.acceptedQty() < 0 || req.damagedQty() < 0) {
            throw new BusinessException("Quantities cannot be negative");
        }
        Purchase purchase = purchaseRepository.findById(req.purchaseId())
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found"));
        User receiver = userRepository.findByEmail(auth.getName()).orElse(null);

        String grnNo = "GRN-2026-" + String.format("%06d", RANDOM.nextInt(1_000_000));
        GoodsReceivedNote grn = GoodsReceivedNote.builder()
                .grnNumber(grnNo)
                .purchase(purchase)
                .receivedBy(receiver)
                .acceptedQty(req.acceptedQty())
                .damagedQty(req.damagedQty())
                .notes(req.notes())
                .receivedAt(Instant.now())
                .build();
        return ApiResponse.ok("Goods Received Note recorded", grnRepository.save(grn));
    }
}
