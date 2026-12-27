package com.inventory.repository;

import com.inventory.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface NotificationRepository extends JpaRepository<Notification, UUID> {
    List<Notification> findAllByOrderByCreatedAtDesc();
    List<Notification> findByIsReadFalseAndResolvedFalseOrderByCreatedAtDesc();
    boolean existsByProductIdAndTypeAndIsReadFalseAndResolvedFalse(UUID productId, String type);
    long countByIsReadFalseAndResolvedFalse();
}
