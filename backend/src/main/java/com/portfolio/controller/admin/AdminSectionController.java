package com.portfolio.controller.admin;

import com.portfolio.dto.Dtos.SectionOrderRequest;
import com.portfolio.dto.Dtos.SectionPatch;
import com.portfolio.service.SectionService;
import com.portfolio.util.Api;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/sections")
public class AdminSectionController {
  private final SectionService sections;

  public AdminSectionController(SectionService sections) {
    this.sections = sections;
  }

  @GetMapping
  public ResponseEntity<?> list() {
    return Api.ok(sections.list());
  }

  @PutMapping("/order")
  public ResponseEntity<?> reorder(@Valid @RequestBody SectionOrderRequest body) {
    return Api.ok(sections.reorder(body.keys()));
  }

  @PatchMapping("/{key}")
  public ResponseEntity<?> patch(@PathVariable String key, @Valid @RequestBody SectionPatch body) {
    return Api.ok(sections.patch(key, body));
  }
}
