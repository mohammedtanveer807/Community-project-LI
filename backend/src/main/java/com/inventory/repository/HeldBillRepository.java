package com.inventory.repository;

import com.inventory.entity.HeldBill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface HeldBillRepository extends JpaRepository<HeldBill, UUID> {
    List<HeldBill> findAllByOrderByCreatedAtDesc();
}
