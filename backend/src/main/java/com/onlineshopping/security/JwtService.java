package com.onlineshopping.security;

import com.onlineshopping.config.AppProperties;
import com.onlineshopping.entity.Role;
import com.onlineshopping.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey signingKey;
    private final long expirationMs;

    public JwtService(AppProperties properties) {
        this.signingKey = Keys.hmacShaKeyFor(deriveKeyBytes(properties.jwt().secret()));
        this.expirationMs = properties.jwt().expirationMs();
    }

    public String generateToken(User user) {
        Instant now = Instant.now();
        Instant expiry = now.plusMillis(expirationMs);

        return Jwts.builder()
                .subject(user.getEmail())
                .claim("uid", user.getId())
                .claim("role", user.getRole().name())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(signingKey)
                .compact();
    }

    public AuthenticatedUser parseToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();

        String email = claims.getSubject();
        Number uidNumber = claims.get("uid", Number.class);
        String roleStr = claims.get("role", String.class);
        if (email == null || uidNumber == null || roleStr == null) {
            throw new JwtException("Missing required claims");
        }
        return new AuthenticatedUser(uidNumber.longValue(), email, Role.valueOf(roleStr), true);
    }

    private byte[] deriveKeyBytes(String rawSecret) {
        if (rawSecret == null || rawSecret.isBlank()) {
            throw new IllegalStateException("JWT_SECRET must be configured.");
        }
        try {
            return MessageDigest.getInstance("SHA-256")
                    .digest(rawSecret.getBytes(StandardCharsets.UTF_8));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 algorithm unavailable", ex);
        }
    }
}
