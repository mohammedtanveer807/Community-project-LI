package com.inventory.repository;

import com.inventory.entity.BusinessSettings;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface BusinessSettingsRepository extends JpaRepository<BusinessSettings, UUID> {
}
