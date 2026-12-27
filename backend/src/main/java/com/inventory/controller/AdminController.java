package com.inventory.controller;

import com.inventory.dto.ApiResponse;
import com.inventory.entity.UserActivity;
import com.inventory.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    public ApiResponse<Map<String, Object>> dashboard(Authentication auth) {
        return ApiResponse.ok(adminService.getAdminDashboard(auth.getName()));
    }

    @GetMapping("/users")
    public ApiResponse<List<Map<String, Object>>> users(Authentication auth,
                                                        @RequestParam(required = false) String status) {
        return ApiResponse.ok(adminService.listUsers(auth.getName(), status));
    }

    @GetMapping("/users/active")
    public ApiResponse<List<Map<String, Object>>> activeUsers(Authentication auth) {
        return ApiResponse.ok(adminService.listUsers(auth.getName(), "ACTIVE"));
    }

    @GetMapping("/users/blocked")
    public ApiResponse<List<Map<String, Object>>> blockedUsers(Authentication auth) {
        return ApiResponse.ok(adminService.listUsers(auth.getName(), "BLOCKED"));
    }

    @PatchMapping("/users/{id}/block")
    public ApiResponse<Map<String, Object>> blockUser(Authentication auth, @PathVariable UUID id) {
        return ApiResponse.ok("User blocked and active sessions invalidated", adminService.blockUser(auth.getName(), id));
    }

    @PatchMapping("/users/{id}/unblock")
    public ApiResponse<Map<String, Object>> unblockUser(Authentication auth, @PathVariable UUID id) {
        return ApiResponse.ok("User unblocked", adminService.unblockUser(auth.getName(), id));
    }

    @DeleteMapping("/users/{id}")
    public ApiResponse<Void> removeUser(Authentication auth, @PathVariable UUID id) {
        adminService.removeUser(auth.getName(), id);
        return ApiResponse.ok("User permanently removed", null);
    }

    @GetMapping("/activity")
    public ApiResponse<List<UserActivity>> activity(Authentication auth) {
        return ApiResponse.ok(adminService.getActivity(auth.getName()));
    }
}
