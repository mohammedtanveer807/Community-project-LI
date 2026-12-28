package com.inventory.repository;

import com.inventory.entity.Sale;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SaleRepository extends JpaRepository<Sale, UUID> {
    Page<Sale> findAllByOrderBySaleDateDesc(Pageable pageable);
    List<Sale> findBySaleDateBetweenOrderBySaleDateAsc(Instant start, Instant end);
    List<Sale> findByCustomerIdOrderBySaleDateDesc(UUID customerId);
    Optional<Sale> findByInvoiceNumber(String invoiceNumber);
    Optional<Sale> findByIdempotencyKey(String idempotencyKey);
    boolean existsByInvoiceNumber(String invoiceNumber);
}
