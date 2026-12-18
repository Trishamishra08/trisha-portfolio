package com.portfolio.controller;

import java.lang.management.ManagementFactory;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {
  private final JdbcTemplate jdbc;

  public HealthController(JdbcTemplate jdbc) {
    this.jdbc = jdbc;
  }

  @GetMapping("/health")
  public ResponseEntity<Map<String, Object>> health() {
    boolean up;
    try {
      up = Integer.valueOf(1).equals(jdbc.queryForObject("select 1", Integer.class));
    } catch (RuntimeException e) {
      up = false;
    }
    Map<String, Object> body = new LinkedHashMap<>();
    body.put("ok", up);
    body.put("db", up ? "up" : "down");
    body.put("uptime", ManagementFactory.getRuntimeMXBean().getUptime() / 1000);
    return ResponseEntity.status(up ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE).body(body);
  }
}
