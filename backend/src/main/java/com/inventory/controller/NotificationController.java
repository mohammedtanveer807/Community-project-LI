package com.inventory.controller;

import com.inventory.dto.ApiResponse;
import com.inventory.entity.Notification;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationRepository notificationRepository;

    @GetMapping
    public ApiResponse<List<Notification>> list() {
        return ApiResponse.ok(notificationRepository.findAllByOrderByCreatedAtDesc());
    }

    @PatchMapping("/{id}/read")
    public ApiResponse<Notification> markRead(@PathVariable UUID id) {
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        n.setRead(true);
        return ApiResponse.ok(notificationRepository.save(n));
    }

    @PatchMapping("/read-all")
    public ApiResponse<Void> markAllRead() {
        List<Notification> unread = notificationRepository.findByIsReadFalseAndResolvedFalseOrderByCreatedAtDesc();
        unread.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);
        return ApiResponse.ok("All notifications marked as read", null);
    }
}
