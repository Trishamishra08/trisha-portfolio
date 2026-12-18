package com.portfolio.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.portfolio.exception.GlobalExceptionHandler;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * CSRF defence in depth (cookies are already SameSite=Strict): a browser always sends Origin on
 * cross-origin writes, so a write from any origin outside the allowlist is refused.
 */
public class OriginCheckFilter extends OncePerRequestFilter {
  private static final Set<String> SAFE = Set.of("GET", "HEAD", "OPTIONS");
  private final List<String> allowed;
  private final ObjectMapper mapper;

  public OriginCheckFilter(List<String> allowed, ObjectMapper mapper) {
    this.allowed = allowed;
    this.mapper = mapper;
  }

  @Override
  protected boolean shouldNotFilter(HttpServletRequest req) {
    return !req.getRequestURI().startsWith("/api/v1");
  }

  @Override
  protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain) throws ServletException, IOException {
    String origin = req.getHeader("Origin");
    if (!SAFE.contains(req.getMethod()) && origin != null && !allowed.contains(origin)) {
      GlobalExceptionHandler.write(mapper, res, HttpStatus.FORBIDDEN, "Origin not allowed");
      return;
    }
    chain.doFilter(req, res);
  }
}
