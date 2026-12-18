package com.portfolio.controller;

import com.fasterxml.jackson.databind.node.ObjectNode;
import com.portfolio.model.Snapshot;
import com.portfolio.service.PublishService;
import java.util.concurrent.TimeUnit;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** GET /api/v1/site: the latest published snapshot, one indexed read, cacheable by any CDN. */
@RestController
@RequestMapping("/api/v1")
public class SiteController {
  private final PublishService publishing;

  public SiteController(PublishService publishing) {
    this.publishing = publishing;
  }

  @GetMapping("/site")
  public ResponseEntity<ObjectNode> site(@RequestHeader(value = HttpHeaders.IF_NONE_MATCH, required = false) String ifNoneMatch) {
    Snapshot snap = publishing.latest();
    String etag = "\"" + snap.getId() + "\"";
    CacheControl cache = CacheControl.maxAge(60, TimeUnit.SECONDS).sMaxAge(300, TimeUnit.SECONDS).staleWhileRevalidate(86400, TimeUnit.SECONDS).cachePublic();
    if (etag.equals(ifNoneMatch)) {
      return ResponseEntity.status(HttpStatus.NOT_MODIFIED).eTag(etag).cacheControl(cache).build();
    }
    // returned bare (no envelope): this exact JSON is what the frontend bakes into its build
    return ResponseEntity.ok().eTag(etag).cacheControl(cache).body(publishing.withVersion(snap));
  }
}
