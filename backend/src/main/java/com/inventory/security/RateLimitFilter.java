package com.inventory.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Sliding-window per-IP rate limiter + request correlation ID injector.
 * Protects authentication endpoints from brute-force/credential stuffing
 * and general API endpoints from abuse.
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final int AUTH_LIMIT_PER_MIN = 15;
    private static final int API_LIMIT_PER_MIN = 180;
    private static final long WINDOW_SECONDS = 60;

    private record WindowBucket(long windowStartEpochSec, AtomicInteger count) {}

    private final ConcurrentHashMap<String, WindowBucket> buckets = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String requestId = request.getHeader("X-Request-Id");
        if (requestId == null || requestId.isBlank() || requestId.length() > 64) {
            requestId = UUID.randomUUID().toString();
        }
        response.setHeader("X-Request-Id", requestId);

        String path = request.getRequestURI();
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response);
            return;
        }

        boolean isAuthEndpoint = path.startsWith("/api/auth/login")
                || path.startsWith("/api/auth/register")
                || path.startsWith("/api/auth/forgot-password");
        int limit = isAuthEndpoint ? AUTH_LIMIT_PER_MIN : API_LIMIT_PER_MIN;
        String key = (isAuthEndpoint ? "AUTH:" : "API:") + resolveClientIp(request);

        long nowSec = Instant.now().getEpochSecond();
        WindowBucket bucket = buckets.compute(key, (k, existing) -> {
            if (existing == null || (nowSec - existing.windowStartEpochSec()) >= WINDOW_SECONDS) {
                return new WindowBucket(nowSec, new AtomicInteger(1));
            }
            existing.count().incrementAndGet();
            return existing;
        });

        int remaining = Math.max(0, limit - bucket.count().get());
        response.setHeader("X-RateLimit-Limit", String.valueOf(limit));
        response.setHeader("X-RateLimit-Remaining", String.valueOf(remaining));

        if (bucket.count().get() > limit) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setHeader("Retry-After", String.valueOf(WINDOW_SECONDS));
            response.getWriter().write(
                    "{\"success\":false,\"message\":\"Too many requests. Please wait before trying again.\",\"requestId\":\""
                            + requestId + "\"}");
            return;
        }

        // Occasional cleanup to prevent unbounded memory growth
        if (buckets.size() > 10_000) {
            buckets.entrySet().removeIf(e -> (nowSec - e.getValue().windowStartEpochSec()) >= WINDOW_SECONDS * 2);
        }

        filterChain.doFilter(request, response);
    }

    private String resolveClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
