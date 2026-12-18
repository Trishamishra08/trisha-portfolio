package com.portfolio.security;

import com.portfolio.config.AppProperties;
import com.portfolio.exception.ApiException;
import com.portfolio.model.Admin;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Service;

/** Short-lived access token + long-lived refresh token, signed with separate secrets. */
@Service
public class JwtService {
  public static final Duration ACCESS_TTL = Duration.ofMinutes(15);
  public static final Duration REFRESH_TTL = Duration.ofDays(7);

  private final SecretKey accessKey;
  private final SecretKey refreshKey;

  public JwtService(AppProperties props) {
    this.accessKey = Keys.hmacShaKeyFor(props.jwt().accessSecret().getBytes(StandardCharsets.UTF_8));
    this.refreshKey = Keys.hmacShaKeyFor(props.jwt().refreshSecret().getBytes(StandardCharsets.UTF_8));
  }

  public String access(Admin admin) {
    return Jwts.builder().subject(String.valueOf(admin.getId())).claim("email", admin.getEmail()).expiration(expiry(ACCESS_TTL)).signWith(accessKey).compact();
  }

  public String refresh(Admin admin) {
    return Jwts.builder().subject(String.valueOf(admin.getId())).claim("tv", admin.getTokenVersion()).expiration(expiry(REFRESH_TTL)).signWith(refreshKey).compact();
  }

  /** Throws ApiException(401) for a missing, forged or expired token. */
  public Claims verifyAccess(String token) { return parse(token, accessKey); }

  public Claims verifyRefresh(String token) { return parse(token, refreshKey); }

  private static Claims parse(String token, SecretKey key) {
    if (token == null || token.isBlank()) throw ApiException.unauthorized("Unauthorized");
    try {
      return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    } catch (JwtException | IllegalArgumentException e) {
      throw ApiException.unauthorized("Session expired");
    }
  }

  private static Date expiry(Duration ttl) {
    return new Date(System.currentTimeMillis() + ttl.toMillis());
  }
}
