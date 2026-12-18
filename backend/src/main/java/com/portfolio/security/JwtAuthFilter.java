package com.portfolio.security;

import com.portfolio.exception.ApiException;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

/** Reads the httpOnly access cookie and, if valid, marks the request as a signed-in admin. */
public class JwtAuthFilter extends OncePerRequestFilter {
  public static final String ACCESS_COOKIE = "pf_access";
  public static final String REFRESH_COOKIE = "pf_refresh";

  private final JwtService jwt;

  public JwtAuthFilter(JwtService jwt) {
    this.jwt = jwt;
  }

  public static String cookie(HttpServletRequest req, String name) {
    Cookie[] cookies = req.getCookies();
    if (cookies == null) return null;
    for (Cookie c : cookies) if (c.getName().equals(name)) return c.getValue();
    return null;
  }

  @Override
  protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain) throws ServletException, IOException {
    String token = cookie(req, ACCESS_COOKIE);
    if (token != null) {
      try {
        Claims c = jwt.verifyAccess(token);
        var principal = new AdminPrincipal(Long.parseLong(c.getSubject()), c.get("email", String.class));
        var auth = new UsernamePasswordAuthenticationToken(principal, null, List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));
        SecurityContextHolder.getContext().setAuthentication(auth);
      } catch (ApiException ignored) {
        // invalid or expired: stay anonymous, protected routes answer 401 and the client refreshes
      }
    }
    chain.doFilter(req, res);
  }
}
