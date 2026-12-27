package com.inventory.controller;

import com.inventory.dto.ApiResponse;
import com.inventory.entity.BusinessSettings;
import com.inventory.repository.BusinessSettingsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class SettingsController {

    private final BusinessSettingsRepository settingsRepository;

    @GetMapping
    public ApiResponse<BusinessSettings> get() {
        BusinessSettings settings = settingsRepository.findAll().stream().findFirst()
                .orElseGet(() -> settingsRepository.save(BusinessSettings.builder()
                        .businessName("StockPulse Retail Mart")
                        .tagline("Smart Inventory, Billing & Business Growth")
                        .address("42 MG Road, Indiranagar, Bengaluru, Karnataka 560038")
                        .phone("+91 80 4567 8910")
                        .email("hello@stockpulse.in")
                        .gstin("29AABCS1429B1Z1")
                        .build()));
        return ApiResponse.ok(settings);
    }

    @PutMapping
    public ApiResponse<BusinessSettings> update(@RequestBody BusinessSettings req) {
        BusinessSettings s = settingsRepository.findAll().stream().findFirst()
                .orElseGet(() -> BusinessSettings.builder().businessName("StockPulse Retail Mart").build());
        if (req.getBusinessName() != null) s.setBusinessName(req.getBusinessName());
        if (req.getTagline() != null) s.setTagline(req.getTagline());
        if (req.getAddress() != null) s.setAddress(req.getAddress());
        if (req.getPhone() != null) s.setPhone(req.getPhone());
        if (req.getEmail() != null) s.setEmail(req.getEmail());
        if (req.getGstin() != null) s.setGstin(req.getGstin());
        if (req.getCurrencySymbol() != null) s.setCurrencySymbol(req.getCurrencySymbol());
        if (req.getDefaultGstRate() != null) s.setDefaultGstRate(req.getDefaultGstRate());
        if (req.getInvoicePrefix() != null) s.setInvoicePrefix(req.getInvoicePrefix());
        s.setAllowNegativeStock(req.isAllowNegativeStock());
        s.setLowStockNotifications(req.isLowStockNotifications());
        return ApiResponse.ok("Settings saved", settingsRepository.save(s));
    }
}
