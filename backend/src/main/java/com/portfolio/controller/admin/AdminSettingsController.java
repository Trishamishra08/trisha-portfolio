package com.portfolio.controller.admin;

import com.fasterxml.jackson.databind.JsonNode;
import com.portfolio.service.SettingsService;
import com.portfolio.util.Api;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/settings")
public class AdminSettingsController {
  private final SettingsService settings;

  public AdminSettingsController(SettingsService settings) {
    this.settings = settings;
  }

  @GetMapping
  public ResponseEntity<?> get() {
    return Api.ok(settings.get());
  }

  @PutMapping
  public ResponseEntity<?> update(@RequestBody JsonNode body) {
    return Api.ok(settings.update(body));
  }
}
