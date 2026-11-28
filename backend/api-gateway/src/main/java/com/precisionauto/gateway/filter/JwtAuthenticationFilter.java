package com.precisionauto.gateway.filter;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SignatureException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.time.Instant;
import java.util.List;

@Component
public class JwtAuthenticationFilter implements GlobalFilter, Ordered {

    @Value("${jwt.secret:PrecisionAutoCareSuperSecretKeyJwt2026SecureKeyWithMin256BitsLength!}")
    private String secretKey;

    private static final List<String> EXCLUDED_PATHS = List.of(
            "/auth/login",
            "/auth/register",
            "/auth/refresh",
            "/auth/logout",
            "/eureka",
            "/actuator"
    );

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();
        String normalizedPath = path.startsWith("/api") ? path.substring(4) : path;
        if (normalizedPath.isEmpty()) {
            normalizedPath = "/";
        }

        // 1. Allow CORS pre-flight OPTIONS requests without auth token
        if (request.getMethod() == HttpMethod.OPTIONS) {
            return chain.filter(exchange);
        }

        // 2. Allow root status endpoint
        if (normalizedPath.equals("/") || normalizedPath.isEmpty()) {
            return chain.filter(exchange);
        }

        // 3. Allow public/unauthenticated endpoints
        for (String excluded : EXCLUDED_PATHS) {
            if (normalizedPath.startsWith(excluded)) {
                return chain.filter(exchange);
            }
        }

        // 4. Check for Authorization header
        if (!request.getHeaders().containsKey(HttpHeaders.AUTHORIZATION)) {
            return onError(exchange, "Authorization header is missing", HttpStatus.UNAUTHORIZED);
        }

        String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return onError(exchange, "Invalid Authorization header format. Expected 'Bearer <token>'", HttpStatus.UNAUTHORIZED);
        }

        String token = authHeader.substring(7).trim();
        if (token.isEmpty()) {
            return onError(exchange, "JWT token is empty", HttpStatus.UNAUTHORIZED);
        }

        try {
            Key key = Keys.hmacShaKeyFor(secretKey.getBytes(StandardCharsets.UTF_8));
            Claims claims = Jwts.parserBuilder()
                    .setSigningKey(key)
                    .build()
                    .parseClaimsJws(token)
                    .getBody();

            String role = String.valueOf(claims.get("role"));
            String userId = String.valueOf(claims.get("userId"));
            String email = claims.getSubject();

            // 5. Role-Based Access Control (RBAC) at the Gateway perimeter
            if (normalizedPath.startsWith("/admin") && !"ADMIN".equalsIgnoreCase(role)) {
                return onError(exchange, "Forbidden: Administrative access requires ADMIN role", HttpStatus.FORBIDDEN);
            }

            // 5. Forward verified user identity claims as downstream headers
            ServerHttpRequest modifiedRequest = request.mutate()
                    .header("X-User-Id", userId != null ? userId : "")
                    .header("X-User-Email", email != null ? email : "")
                    .header("X-User-Role", role != null ? role : "")
                    .build();

            return chain.filter(exchange.mutate().request(modifiedRequest).build());

        } catch (ExpiredJwtException e) {
            return onError(exchange, "JWT token has expired. Please log in again.", HttpStatus.UNAUTHORIZED);
        } catch (SignatureException | MalformedJwtException e) {
            return onError(exchange, "Invalid or corrupted JWT token signature.", HttpStatus.UNAUTHORIZED);
        } catch (Exception e) {
            return onError(exchange, "JWT token validation failed: " + e.getMessage(), HttpStatus.UNAUTHORIZED);
        }
    }

    private Mono<Void> onError(ServerWebExchange exchange, String err, HttpStatus httpStatus) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(httpStatus);
        response.getHeaders().add("Content-Type", "application/json");
        String body = String.format("{\"timestamp\":\"%s\",\"status\":%d,\"error\":\"%s\",\"message\":\"%s\",\"path\":\"%s\"}",
                Instant.now().toString(), httpStatus.value(), httpStatus.getReasonPhrase(), err, exchange.getRequest().getURI().getPath());
        return response.writeWith(Mono.just(response.bufferFactory().wrap(body.getBytes(StandardCharsets.UTF_8))));
    }

    @Override
    public int getOrder() {
        return -1; // Highest precedence to execute before routing filters
    }
}
