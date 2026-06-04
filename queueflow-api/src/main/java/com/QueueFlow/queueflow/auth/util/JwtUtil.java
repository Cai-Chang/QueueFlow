package com.QueueFlow.queueflow.auth.util;

import com.QueueFlow.queueflow.auth.security.LoginUser;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Collections;
import java.util.Date;
import java.util.List;

@Component
public class JwtUtil {

    private final SecretKey secretKey;
    private final long expireMinutes;

    public JwtUtil(
            @Value("${queueflow.jwt.secret}") String secret,
            @Value("${queueflow.jwt.expire-minutes}") long expireMinutes
    ) {
        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expireMinutes = expireMinutes;
    }

    public String generateToken(Long userId, String username, List<String> roles) {
        Instant now = Instant.now();
        Instant expiresAt = now.plus(Duration.ofMinutes(expireMinutes));

        return Jwts.builder()
                .subject(String.valueOf(userId))
                .claim("username", username)
                .claim("roles", roles)
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiresAt))
                .signWith(secretKey)
                .compact();
    }

    public LoginUser parseToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();

        Long userId = Long.valueOf(claims.getSubject());
        String username = claims.get("username", String.class);
        List<?> roleClaims = claims.get("roles", List.class);
        List<String> roles = roleClaims == null
                ? Collections.emptyList()
                : roleClaims.stream().map(String::valueOf).toList();

        return new LoginUser(userId, username, roles);
    }
}
