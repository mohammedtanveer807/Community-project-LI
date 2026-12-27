package com.inventory.controller;

import com.inventory.dto.ApiResponse;
import com.inventory.service.AuthService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    public record LoginRequest(@Email @NotBlank String email, @NotBlank String password) {}
    public record RegisterRequest(@NotBlank @Size(max = 120) String fullName, @Email @NotBlank String email,
                                  @NotBlank @Size(min = 8, max = 128) String password, @Size(max = 20) String phone, String role) {}
    public record ForgotPasswordRequest(@Email @NotBlank String email) {}
    public record UpdateProfileRequest(@Size(max = 120) String fullName, @Size(max = 20) String phone) {}

    @PostMapping("/login")
    public ApiResponse<Map<String, Object>> login(@Valid @RequestBody LoginRequest req) {
        return ApiResponse.ok("Login successful", authService.login(req.email(), req.password()));
    }

    @PostMapping("/register")
    public ApiResponse<Map<String, Object>> register(@Valid @RequestBody RegisterRequest req) {
        return ApiResponse.ok("Account created", authService.register(req.fullName(), req.email(), req.password(), req.phone(), req.role()));
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout() {
        return ApiResponse.ok("Logged out successfully", null);
    }

    @PostMapping("/forgot-password")
    public ApiResponse<String> forgotPassword(@Valid @RequestBody ForgotPasswordRequest req) {
        return ApiResponse.ok(authService.initiatePasswordReset(req.email()));
    }

    @GetMapping("/me")
    public ApiResponse<Map<String, Object>> me(Authentication auth) {
        return ApiResponse.ok(authService.getProfile(auth.getName()));
    }

    @PutMapping("/me")
    public ApiResponse<Map<String, Object>> updateMe(Authentication auth, @Valid @RequestBody UpdateProfileRequest req) {
        return ApiResponse.ok("Profile updated", authService.updateProfile(auth.getName(), req.fullName(), req.phone()));
    }
}
