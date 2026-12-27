package com.inventory.controller;

import com.inventory.dto.ApiResponse;
import com.inventory.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/summary")
    public ApiResponse<Map<String, Object>> summary(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ApiResponse.ok(dashboardService.getSummary(startDate, endDate));
    }

    @GetMapping("/sales-chart")
    public ApiResponse<List<Map<String, Object>>> salesChart(@RequestParam(defaultValue = "30") int days) {
        return ApiResponse.ok(dashboardService.getSalesChart(Math.min(Math.max(days, 1), 365)));
    }

    @GetMapping("/top-products")
    public ApiResponse<List<Map<String, Object>>> topProducts(@RequestParam(defaultValue = "5") int limit) {
        return ApiResponse.ok(dashboardService.getTopProducts(limit));
    }

    @GetMapping("/category-sales")
    public ApiResponse<List<Map<String, Object>>> categorySales() {
        return ApiResponse.ok(dashboardService.getCategorySales());
    }
}
