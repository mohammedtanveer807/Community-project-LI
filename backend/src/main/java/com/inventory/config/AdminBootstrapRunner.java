package com.inventory.config;

import com.inventory.entity.Role;
import com.inventory.entity.User;
import com.inventory.repository.RoleRepository;
import com.inventory.repository.UserRepository;
import com.inventory.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AdminBootstrapRunner implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${OWNER_PASSWORD:${ADMIN_INITIAL_PASSWORD:}}")
    private String ownerPassword;

    @Override
    public void run(String... args) {
        if (ownerPassword == null || ownerPassword.isBlank()) {
            return;
        }
        Role superAdminRole = roleRepository.findByName("SUPER_ADMIN")
                .orElseGet(() -> roleRepository.save(Role.builder()
                        .name("SUPER_ADMIN")
                        .description("Authorized Owner and Super Administrator")
                        .build()));

        userRepository.findByEmail(AdminService.SUPER_ADMIN_EMAIL).ifPresentOrElse(
                existing -> {
                    existing.setRole(superAdminRole);
                    existing.setActive(true);
                    userRepository.save(existing);
                },
                () -> userRepository.save(User.builder()
                        .fullName("Mohammed Tanveer")
                        .email(AdminService.SUPER_ADMIN_EMAIL)
                        .passwordHash(passwordEncoder.encode(ownerPassword))
                        .role(superAdminRole)
                        .active(true)
                        .build())
        );
    }
}
