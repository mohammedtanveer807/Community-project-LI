package com.inventory.service;

import com.inventory.entity.AdminAuditLog;
import com.inventory.entity.User;
import com.inventory.entity.UserActivity;
import com.inventory.entity.UserSession;
import com.inventory.exception.BusinessException;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.AdminAuditLogRepository;
import com.inventory.repository.UserActivityRepository;
import com.inventory.repository.UserRepository;
import com.inventory.repository.UserSessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    public static final String SUPER_ADMIN_EMAIL = "mohammedtanveer0049@gmail.com";

    private final UserRepository userRepository;
    private final UserSessionRepository sessionRepository;
    private final UserActivityRepository activityRepository;
    private final AdminAuditLogRepository auditLogRepository;

    public User requireSuperAdmin(String email) {
        if (email == null || !email.equalsIgnoreCase(SUPER_ADMIN_EMAIL)) {
            throw new AccessDeniedException("Only the authorized Super Administrator can access this resource.");
        }
        User admin = userRepository.findByEmail(SUPER_ADMIN_EMAIL)
                .orElseThrow(() -> new AccessDeniedException("Authorized administrator account not found."));
        if (!"SUPER_ADMIN".equalsIgnoreCase(admin.getRole().getName())) {
            throw new AccessDeniedException("Super Administrator role is required.");
        }
        return admin;
    }

    public Map<String, Object> getLiveUserStats() {
        Instant now = Instant.now();
        List<User> allUsers = userRepository.findAll();
        List<UserSession> activeSessions = sessionRepository.findActiveSessions(now);
        Set<UUID> uniqueLoggedInUsers = activeSessions.stream()
                .map(s -> s.getUser().getId())
                .collect(Collectors.toSet());
        long blockedCount = allUsers.stream().filter(u -> !u.isActive()).count();

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalRegisteredUsers", allUsers.size());
        stats.put("currentlyLoggedInUsers", uniqueLoggedInUsers.size());
        stats.put("activeSessions", activeSessions.size());
        stats.put("blockedUsers", blockedCount);
        return stats;
    }

    public Map<String, Object> getAdminDashboard(String adminEmail) {
        requireSuperAdmin(adminEmail);
        Instant weekAgo = Instant.now().minus(7, ChronoUnit.DAYS);
        List<User> allUsers = userRepository.findAll();
        long newRegistrations = allUsers.stream()
                .filter(u -> u.getCreatedAt() != null && u.getCreatedAt().isAfter(weekAgo))
                .count();

        Map<String, Object> out = new LinkedHashMap<>(getLiveUserStats());
        out.put("newRegistrations", newRegistrations);
        out.put("recentActivity", activityRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, 20)).getContent());
        out.put("auditLogs", auditLogRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, 20)).getContent());
        return out;
    }

    public List<Map<String, Object>> listUsers(String adminEmail, String statusFilter) {
        requireSuperAdmin(adminEmail);
        Instant now = Instant.now();
        Set<UUID> activeUserIds = sessionRepository.findActiveSessions(now).stream()
                .map(s -> s.getUser().getId())
                .collect(Collectors.toSet());

        return userRepository.findAll().stream()
                .filter(u -> {
                    if ("BLOCKED".equalsIgnoreCase(statusFilter)) return !u.isActive();
                    if ("ACTIVE".equalsIgnoreCase(statusFilter)) return activeUserIds.contains(u.getId()) && u.isActive();
                    return true;
                })
                .map(u -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", u.getId());
                    m.put("fullName", u.getFullName());
                    m.put("email", u.getEmail());
                    m.put("role", u.getRole().getName());
                    m.put("registeredAt", u.getCreatedAt());
                    m.put("lastLoginAt", u.getLastLoginAt());
                    m.put("accountStatus", u.isActive() ? "ACTIVE" : "BLOCKED");
                    m.put("loginStatus", activeUserIds.contains(u.getId()) && u.isActive() ? "ONLINE" : "OFFLINE");
                    m.put("isProtectedAdmin", u.getEmail().equalsIgnoreCase(SUPER_ADMIN_EMAIL));
                    return m;
                })
                .toList();
    }

    @Transactional
    public Map<String, Object> blockUser(String adminEmail, UUID targetId) {
        User admin = requireSuperAdmin(adminEmail);
        User target = userRepository.findById(targetId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (target.getEmail().equalsIgnoreCase(SUPER_ADMIN_EMAIL)) {
            throw new BusinessException("The Super Administrator account cannot be blocked.");
        }
        target.setActive(false);
        userRepository.save(target);
        sessionRepository.revokeAllForUser(target.getId());

        auditLogRepository.save(AdminAuditLog.builder()
                .adminUser(admin).targetUser(target)
                .action("BLOCK_USER")
                .details("Blocked account and invalidated active sessions for " + target.getEmail())
                .build());
        activityRepository.save(UserActivity.builder()
                .user(target).activityType("ACCOUNT_BLOCKED")
                .details("Blocked by Super Administrator")
                .build());
        return Map.of("id", target.getId(), "accountStatus", "BLOCKED");
    }

    @Transactional
    public Map<String, Object> unblockUser(String adminEmail, UUID targetId) {
        User admin = requireSuperAdmin(adminEmail);
        User target = userRepository.findById(targetId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        target.setActive(true);
        userRepository.save(target);

        auditLogRepository.save(AdminAuditLog.builder()
                .adminUser(admin).targetUser(target)
                .action("UNBLOCK_USER")
                .details("Restored account access for " + target.getEmail())
                .build());
        activityRepository.save(UserActivity.builder()
                .user(target).activityType("ACCOUNT_UNBLOCKED")
                .details("Unblocked by Super Administrator")
                .build());
        return Map.of("id", target.getId(), "accountStatus", "ACTIVE");
    }

    @Transactional
    public void removeUser(String adminEmail, UUID targetId) {
        User admin = requireSuperAdmin(adminEmail);
        User target = userRepository.findById(targetId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (target.getEmail().equalsIgnoreCase(SUPER_ADMIN_EMAIL)) {
            throw new BusinessException("The Super Administrator account cannot be removed.");
        }
        sessionRepository.revokeAllForUser(target.getId());
        auditLogRepository.save(AdminAuditLog.builder()
                .adminUser(admin).targetUser(null)
                .action("REMOVE_USER")
                .details("Permanently removed user " + target.getEmail() + " (" + target.getId() + ")")
                .build());
        userRepository.delete(target);
    }

    public List<UserActivity> getActivity(String adminEmail) {
        requireSuperAdmin(adminEmail);
        return activityRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, 50)).getContent();
    }
}
