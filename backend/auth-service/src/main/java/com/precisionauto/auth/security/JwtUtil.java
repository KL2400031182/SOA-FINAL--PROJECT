package com.precisionauto.auth.security;

import com.precisionauto.auth.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
public class JwtUtil {

    @Value("${jwt.secret:PrecisionAutoCareSuperSecretKeyJwt2026SecureKeyWithMin256BitsLength!}")
    private String secretKey;

    @Value("${jwt.expiration:86400000}")
    private long expirationMs;

    private Key getSigningKey() {
        byte[] keyBytes = secretKey.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateToken(User user) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", user.getId());
        claims.put("email", user.getEmail());
        claims.put("role", user.getRole().name());

        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expirationMs);

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(user.getEmail())
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    public Claims extractClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    public String extractEmail(String token) {
        return extractClaims(token).getSubject();
    }

    public boolean isTokenValid(String token) {
        try {
            Claims claims = extractClaims(token);
            return !claims.getExpiration().before(new Date());
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Returns the token expiry as epoch-seconds (for blacklist TTL).
     */
    public long getExpirationEpochSecond(String token) {
        return extractClaims(token).getExpiration().toInstant().getEpochSecond();
    }

    /**
     * Re-issues a new access token for the same user identity found in oldToken.
     * Caller must validate the old token first.
     */
    public String refreshToken(String oldToken) {
        Claims claims = extractClaims(oldToken);
        String email = claims.getSubject();

        // Reconstruct a minimal User-like object just for generateToken
        com.precisionauto.auth.entity.User stub = new com.precisionauto.auth.entity.User();
        stub.setId(((Number) claims.get("userId")).longValue());
        stub.setEmail(email);
        stub.setName(email);
        stub.setPassword("");
        stub.setRole(com.precisionauto.auth.entity.Role.valueOf(
                String.valueOf(claims.get("role"))));
        return generateToken(stub);
    }
}
