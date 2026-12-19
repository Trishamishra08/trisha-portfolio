package com.portfolio.controller;

import com.portfolio.config.AppProperties;
import com.portfolio.dto.Dtos.AdminView;
import com.portfolio.dto.Dtos.LoginRequest;
import com.portfolio.security.AdminPrincipal;
import com.portfolio.security.JwtAuthFilter;
import com.portfolio.security.JwtService;
import com.portfolio.service.AuthService;
import com.portfolio.util.Api;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.Duration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
  private static final String REFRESH_PATH = "/api/v1/auth";

  private final AuthService auth;
  private final JwtService jwt;
  private final AppProperties props;

  public AuthController(AuthService auth, JwtService jwt, AppProperties props) {
    this.auth = auth;
    this.jwt = jwt;
    this.props = props;
  }

  @PostMapping("/login")
  public ResponseEntity<?> login(@Valid @RequestBody LoginRequest body) {
    return withSession(auth.login(body.email(), body.password()));
  }

  @PostMapping("/refresh")
  public ResponseEntity<?> refresh(HttpServletRequest req) {
    return withSession(auth.refresh(JwtAuthFilter.cookie(req, JwtAuthFilter.REFRESH_COOKIE)));
  }

  @PostMapping("/logout")
  public ResponseEntity<?> logout(HttpServletRequest req) {
    try {
      auth.logoutEverywhere(Long.parseLong(jwt.verifyAccess(JwtAuthFilter.cookie(req, JwtAuthFilter.ACCESS_COOKIE)).getSubject()));
    } catch (RuntimeException ignored) {
      // already signed out
    }
    return ResponseEntity.ok()
        .header(HttpHeaders.SET_COOKIE, cookie(JwtAuthFilter.ACCESS_COOKIE, "", "/", Duration.ZERO).toString())
        .header(HttpHeaders.SET_COOKIE, cookie(JwtAuthFilter.REFRESH_COOKIE, "", REFRESH_PATH, Duration.ZERO).toString())
        .body(new Api.Envelope<>(true, null));
  }

  @GetMapping("/me")
  public ResponseEntity<?> me(@AuthenticationPrincipal AdminPrincipal admin) {
    return Api.ok(AdminView.of(auth.get(admin.id())));
  }

  private ResponseEntity<?> withSession(AuthService.Session s) {
    return ResponseEntity.ok()
        .header(HttpHeaders.SET_COOKIE, cookie(JwtAuthFilter.ACCESS_COOKIE, s.access(), "/", JwtService.ACCESS_TTL).toString())
        .header(HttpHeaders.SET_COOKIE, cookie(JwtAuthFilter.REFRESH_COOKIE, s.refresh(), REFRESH_PATH, JwtService.REFRESH_TTL).toString())
        .body(new Api.Envelope<>(true, AdminView.of(s.admin())));
  }

  private ResponseCookie cookie(String name, String value, String path, Duration maxAge) {
    return ResponseCookie.from(name, value).httpOnly(true).secure(props.cookieSecure()).sameSite(props.cookieSameSite()).path(path).maxAge(maxAge).build();
  }
}
