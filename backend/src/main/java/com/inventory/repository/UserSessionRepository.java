package com.inventory.repository;

import com.inventory.entity.UserSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserSessionRepository extends JpaRepository<UserSession, UUID> {
    Optional<UserSession> findBySessionId(String sessionId);

    @Query("SELECT s FROM UserSession s WHERE s.revoked = false AND s.expiresAt > :now AND s.user.active = true")
    List<UserSession> findActiveSessions(@Param("now") Instant now);

    @Modifying
    @Query("UPDATE UserSession s SET s.revoked = true WHERE s.user.id = :userId AND s.revoked = false")
    int revokeAllForUser(@Param("userId") UUID userId);
}
