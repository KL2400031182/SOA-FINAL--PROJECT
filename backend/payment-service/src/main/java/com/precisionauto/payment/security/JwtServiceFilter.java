package com.precisionauto.payment.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SignatureException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.time.Instant;
import java.util.List;

@Component
public class JwtServiceFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(JwtServiceFilter.class);

    @Value("${jwt.secret:PrecisionAutoCareSuperSecretKeyJwt2026SecureKeyWithMin256BitsLength!}")
    private String secretKey;

    private static final List<String> PUBLIC_PATHS = List.of("/actuator", "/", "/internal/");

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        if (HttpMethod.OPTIONS.name().equalsIgnoreCase(request.getMethod())) {
            filterChain.doFilter(request, response); return;
        }
        String path = request.getRequestURI();
        if (path.equals("/") || path.startsWith("/actuator") || path.startsWith("/internal/")) {
            filterChain.doFilter(request, response); return;
        }
        String internalHeader = request.getHeader("X-Internal-Call");
        if ("true".equals(internalHeader)) {
            String remoteAddr = request.getRemoteAddr();
            if ("127.0.0.1".equals(remoteAddr) || "0:0:0:0:0:0:0:1".equals(remoteAddr)) {
                filterChain.doFilter(request, response); return;
            }
        }
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            sendError(response, 401, "Authorization header missing or invalid"); return;
        }
        String token = authHeader.substring(7).trim();
        try {
            Key key = Keys.hmacShaKeyFor(secretKey.getBytes(StandardCharsets.UTF_8));
            Claims claims = Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token).getBody();
            request.setAttribute("userId", claims.get("userId"));
            request.setAttribute("userEmail", claims.getSubject());
            request.setAttribute("userRole", claims.get("role"));
            filterChain.doFilter(request, response);
        } catch (ExpiredJwtException e) {
            sendError(response, 401, "JWT token has expired");
        } catch (SignatureException | MalformedJwtException e) {
            sendError(response, 401, "Invalid JWT token signature");
        } catch (Exception e) {
            log.error("JWT validation error: {}", e.getMessage());
            sendError(response, 401, "JWT validation failed");
        }
    }

    private void sendError(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.getWriter().write(String.format(
                "{\"timestamp\":\"%s\",\"status\":%d,\"error\":\"Unauthorized\",\"message\":\"%s\"}",
                Instant.now(), status, message));
    }
}
