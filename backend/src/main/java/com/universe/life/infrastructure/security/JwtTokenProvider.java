package com.universe.life.infrastructure.security;

import com.universe.life.common.exception.BizException;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.List;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class JwtTokenProvider {

    private final SecretKey key;
    private final int accessHours;
    private final int refreshDays;

    public JwtTokenProvider(
            @Value("${universe.security.jwt.secret}") String secret,
            @Value("${universe.security.jwt.access-token-expire-hour}") int accessHours,
            @Value("${universe.security.jwt.refresh-token-expire-day}") int refreshDays) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.accessHours = accessHours;
        this.refreshDays = refreshDays;
    }

    public String createAccessToken(Long userId, String username) {
        return createAccessToken(userId, username, List.of(), List.of());
    }

    public String createAccessToken(Long userId, String username, List<String> roles, List<String> permissions) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(String.valueOf(userId))
                .claim("username", username)
                .claim("type", "access")
                .claim("roles", roles)
                .claim("permissions", permissions)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(accessHours, ChronoUnit.HOURS)))
                .signWith(key)
                .compact();
    }

    public String createRefreshToken(Long userId, String username) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(String.valueOf(userId))
                .claim("username", username)
                .claim("type", "refresh")
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(refreshDays, ChronoUnit.DAYS)))
                .signWith(key)
                .compact();
    }

    public Claims parseToken(String token) {
        try {
            return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
        } catch (Exception exception) {
            throw new BizException(401, com.universe.life.common.exception.ErrorMessageConstants.INVALID_TOKEN);
        }
    }
}


