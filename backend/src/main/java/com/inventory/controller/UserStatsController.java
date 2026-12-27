package com.inventory.controller;

import com.inventory.dto.ApiResponse;
import com.inventory.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserStatsController {

    private final AdminService adminService;

    @GetMapping("/live-stats")
    public ApiResponse<Map<String, Object>> liveStats() {
        return ApiResponse.ok(adminService.getLiveUserStats());
    }
}
