package com.inventory.repository;

import com.inventory.entity.ProductReturn;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ProductReturnRepository extends JpaRepository<ProductReturn, UUID> {
    List<ProductReturn> findBySaleIdOrderByReturnedAtDesc(UUID saleId);
}
