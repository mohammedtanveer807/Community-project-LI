package com.inventory.repository;

import com.inventory.entity.CashRegister;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CashRegisterRepository extends JpaRepository<CashRegister, UUID> {
    Optional<CashRegister> findFirstByStatusOrderByOpenedAtDesc(String status);
    List<CashRegister> findAllByOrderByOpenedAtDesc();
}
