package com.precisionauto.auth.security;

import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory token blacklist.
 * When a user logs out, their access token JTI (or full token string)
 * is stored here until it expires. The gateway filter checks this store.
 *
 * Production note: replace with Redis SET + TTL for multi-instance deployments.
 */
@Component
public class TokenBlacklist {

    // Key = token string, Value = expiry epoch-second
    private final Map<String, Long> blacklisted = new ConcurrentHashMap<>();

    public void blacklist(String token, long expiresAtEpochSecond) {
        blacklisted.put(token, expiresAtEpochSecond);
        evictExpired();
    }

    public boolean isBlacklisted(String token) {
        Long expiresAt = blacklisted.get(token);
        if (expiresAt == null) return false;
        if (Instant.now().getEpochSecond() > expiresAt) {
            blacklisted.remove(token);
            return false;
        }
        return true;
    }

    private void evictExpired() {
        long now = Instant.now().getEpochSecond();
        blacklisted.entrySet().removeIf(e -> e.getValue() < now);
    }
}
