package com.recurringflex.gateway.config;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;

/**
 * Parses and validates the HS256 JWT issued by USER-SERVICE.
 * Both services share the same app.jwt.secret value.
 */
@Component
public class JwtValidator {

    private final JwtProperties jwtProperties;
    private SecretKey key;

    public JwtValidator(JwtProperties jwtProperties) {
        this.jwtProperties = jwtProperties;
    }

    
    @PostConstruct
void init() {
    String secret = jwtProperties.getSecret();

    if (secret == null || secret.isBlank()) {
        throw new IllegalStateException("JWT secret is missing!");
    }

    System.out.println("JWT secret length received by Gateway: "
            + secret.getBytes(StandardCharsets.UTF_8).length);

    this.key = Keys.hmacShaKeyFor(
            secret.getBytes(StandardCharsets.UTF_8)
    );
}

    /**
     * @return the token claims if the signature and expiry are valid
     * @throws io.jsonwebtoken.JwtException if the token is invalid, tampered with or expired
     */
    public Claims parse(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }


}
