package com.inventory.service;

import com.inventory.entity.Role;
import com.inventory.entity.User;
import com.inventory.exception.BusinessException;
import com.inventory.exception.ResourceNotFoundException;
import com.inventory.repository.RoleRepository;
import com.inventory.repository.UserRepository;
import com.inventory.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationManager authenticationManager;

    private static final String SUPER_ADMIN_EMAIL = "mohammedtanveer0049@gmail.com";
    private static final java.util.regex.Pattern STRONG_PASSWORD =
            java.util.regex.Pattern.compile("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,128}$");

    @Transactional
    public Map<String, Object> register(String fullName, String email, String password, String phone, String roleName) {
        String normalizedEmail = email.trim().toLowerCase();
        if (normalizedEmail.equalsIgnoreCase(SUPER_ADMIN_EMAIL)) {
            throw new org.springframework.security.access.AccessDeniedException("Registration with this email is not permitted.");
        }
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new BusinessException("Unable to create account with the provided details.");
        }
        if (password == null || !STRONG_PASSWORD.matcher(password).matches()) {
            throw new BusinessException("Password must be 8+ characters and include uppercase, lowercase, number, and symbol.");
        }
        // SECURITY FIX (CWE-269): Never trust client-supplied role during public self-registration.
        // Elevated roles (SUPER_ADMIN, ADMIN, MANAGER) may only be assigned by the authorized Super Admin.
        Role role = roleRepository.findByName("STAFF")
                .orElseThrow(() -> new ResourceNotFoundException("Default role not found"));

        User user = User.builder()
                .fullName(fullName.trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(password))
                .phone(phone != null ? phone.trim() : null)
                .role(role)
                .active(true)
                .build();
        user = userRepository.save(user);
        String token = jwtTokenProvider.generateToken(user.getEmail(), role.getName());
        return Map.of(
                "token", token,
                "user", toUserMap(user)
        );
    }

    @Transactional
    public Map<String, Object> login(String email, String password) {
        String normalizedEmail = email.trim().toLowerCase();
        User existing = userRepository.findByEmail(normalizedEmail).orElse(null);
        if (existing != null && !existing.isActive()) {
            throw new org.springframework.security.access.AccessDeniedException("This account has been blocked by an administrator.");
        }
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(normalizedEmail, password));
        User user = existing != null ? existing : userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (!user.isActive()) {
            throw new org.springframework.security.access.AccessDeniedException("This account has been blocked by an administrator.");
        }
        user.setLastLoginAt(Instant.now());
        userRepository.save(user);
        String token = jwtTokenProvider.generateToken(user.getEmail(), user.getRole().getName());
        return Map.of(
                "token", token,
                "user", toUserMap(user)
        );
    }

    @Transactional
    public String initiatePasswordReset(String email) {
        String normalizedEmail = email.trim().toLowerCase();
        // SECURITY FIX: Do not expose public password reset for the protected Super Admin account,
        // and return a uniform response to prevent user-enumeration attacks.
        if (!normalizedEmail.equalsIgnoreCase(SUPER_ADMIN_EMAIL)) {
            userRepository.findByEmail(normalizedEmail).ifPresent(user -> {
                String token = UUID.randomUUID().toString();
                user.setResetToken(token);
                user.setResetTokenExpiresAt(Instant.now().plus(30, ChronoUnit.MINUTES));
                userRepository.save(user);
            });
        }
        return "If an eligible account matches that email, password reset instructions have been prepared.";
    }

    public Map<String, Object> getProfile(String email) {
        User user = userRepository.findByEmail(email.toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return toUserMap(user);
    }

    @Transactional
    public Map<String, Object> updateProfile(String email, String fullName, String phone) {
        User user = userRepository.findByEmail(email.toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (fullName != null && !fullName.isBlank()) user.setFullName(fullName.trim());
        if (phone != null) user.setPhone(phone.trim());
        user = userRepository.save(user);
        return toUserMap(user);
    }

    public Map<String, Object> toUserMap(User user) {
        return Map.of(
                "id", user.getId(),
                "fullName", user.getFullName(),
                "email", user.getEmail(),
                "phone", user.getPhone() == null ? "" : user.getPhone(),
                "role", user.getRole().getName(),
                "active", user.isActive()
        );
    }
}
