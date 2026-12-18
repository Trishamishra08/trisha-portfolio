package com.portfolio.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.portfolio.config.AppProperties;
import com.portfolio.exception.GlobalExceptionHandler;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Predicate;
import org.springframework.http.HttpStatus;
import org.springframework.web.filter.OncePerRequestFilter;

/** Fixed-window limits per client IP: login attempts, contact-form posts, and the API as a whole. */
public class RateLimitFilter extends OncePerRequestFilter {
  private record Rule(String name, Predicate<HttpServletRequest> matches, int limit, long windowMs, String message) {}

  private static final class Window {
    long start;
    int count;
  }

  private final List<Rule> rules;
  private final ConcurrentHashMap<String, Window> windows = new ConcurrentHashMap<>();
  private final ObjectMapper mapper;

  public RateLimitFilter(AppProperties.RateLimit limits, ObjectMapper mapper) {
    this.mapper = mapper;
    this.rules = List.of(
        new Rule("login", r -> r.getMethod().equals("POST") && r.getRequestURI().equals("/api/v1/auth/login"), limits.login(), Duration.ofMinutes(15).toMillis(), "Too many login attempts. Try again later."),
        new Rule("message", r -> r.getMethod().equals("POST") && r.getRequestURI().equals("/api/v1/messages"), limits.message(), Duration.ofHours(1).toMillis(), "Too many messages. Please try again later."),
        new Rule("api", r -> true, limits.api(), Duration.ofMinutes(1).toMillis(), "Too many requests. Please slow down."));
  }

  @Override
  protected boolean shouldNotFilter(HttpServletRequest req) {
    return !req.getRequestURI().startsWith("/api/v1");
  }

  @Override
  protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain) throws ServletException, IOException {
    long now = System.currentTimeMillis();
    if (windows.size() > 10_000) windows.values().removeIf(w -> now - w.start > Duration.ofHours(1).toMillis());
    String ip = req.getRemoteAddr();
    for (Rule rule : rules) {
      if (!rule.matches().test(req)) continue;
      Window w = windows.computeIfAbsent(rule.name() + ":" + ip, k -> new Window());
      boolean blocked;
      synchronized (w) {
        if (now - w.start > rule.windowMs()) {
          w.start = now;
          w.count = 0;
        }
        blocked = ++w.count > rule.limit();
      }
      if (blocked) {
        GlobalExceptionHandler.write(mapper, res, HttpStatus.TOO_MANY_REQUESTS, rule.message());
        return;
      }
    }
    chain.doFilter(req, res);
  }
}
