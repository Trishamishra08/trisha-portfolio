package com.portfolio.controller.admin;

import com.fasterxml.jackson.databind.JsonNode;
import com.portfolio.dto.Dtos.MediaView;
import com.portfolio.service.MediaService;
import com.portfolio.util.Api;
import com.portfolio.util.Ids;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/admin/media")
public class AdminMediaController {
  private final MediaService media;

  public AdminMediaController(MediaService media) {
    this.media = media;
  }

  @GetMapping
  public ResponseEntity<?> list() {
    return Api.ok(media.list().stream().map(MediaView::of).toList());
  }

  @PostMapping(consumes = "multipart/form-data")
  public ResponseEntity<?> upload(@RequestPart(value = "file", required = false) MultipartFile file, @RequestParam(value = "alt", defaultValue = "") String alt) {
    return Api.created(MediaView.of(media.upload(file, alt)));
  }

  @GetMapping("/{id}/usage")
  public ResponseEntity<?> usage(@PathVariable String id) {
    return Api.ok(Map.of("usedBy", media.usage(Ids.parse(id))));
  }

  @PatchMapping("/{id}")
  public ResponseEntity<?> updateAlt(@PathVariable String id, @RequestBody JsonNode body) {
    return Api.ok(MediaView.of(media.updateAlt(id, body.path("alt").asText(""))));
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<?> delete(@PathVariable String id) {
    media.delete(id);
    return Api.ok(null);
  }
}
