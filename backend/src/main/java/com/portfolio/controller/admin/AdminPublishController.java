package com.portfolio.controller.admin;

import com.portfolio.dto.Dtos.PublishRequest;
import com.portfolio.security.AdminPrincipal;
import com.portfolio.service.PublishService;
import com.portfolio.service.SiteService;
import com.portfolio.util.Api;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminPublishController {
  private final PublishService publishing;
  private final SiteService site;

  public AdminPublishController(PublishService publishing, SiteService site) {
    this.publishing = publishing;
    this.site = site;
  }

  /** Exactly what Publish would produce right now, for the admin preview pane. */
  @GetMapping("/preview")
  public ResponseEntity<?> preview() {
    Map<String, Object> body = new LinkedHashMap<>(site.build());
    body.put("version", "preview");
    return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(new Api.Envelope<>(true, body));
  }

  @PostMapping("/publish")
  public ResponseEntity<?> publish(@AuthenticationPrincipal AdminPrincipal admin, @RequestBody(required = false) PublishRequest body) {
    return Api.created(publishing.publish(admin.id(), body == null ? "" : body.note()));
  }

  @GetMapping("/revisions")
  public ResponseEntity<?> revisions() {
    return Api.ok(publishing.revisions());
  }

  @PostMapping("/revisions/{id}/restore")
  public ResponseEntity<?> restore(@AuthenticationPrincipal AdminPrincipal admin, @PathVariable String id) {
    return Api.created(publishing.restore(id, admin.id()));
  }
}
