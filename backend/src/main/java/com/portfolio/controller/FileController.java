package com.portfolio.controller;

import com.portfolio.repository.MediaFileRepository;
import java.util.concurrent.TimeUnit;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

/**
 * Serves files kept in the database. Names are unique, so browsers may cache them for a year.
 * Returning a Resource lets Spring answer Range requests, which video players use to seek and loop.
 */
@RestController
public class FileController {
  private final MediaFileRepository files;

  public FileController(MediaFileRepository files) {
    this.files = files;
  }

  @GetMapping("/files/{name:.+}")
  public ResponseEntity<Resource> file(@PathVariable String name) {
    return files.findById(name)
        .map(f -> ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(f.getMime()))
            .cacheControl(CacheControl.maxAge(365, TimeUnit.DAYS).cachePublic().immutable())
            .body((Resource) new ByteArrayResource(f.getData())))
        .orElseGet(() -> ResponseEntity.notFound().build());
  }
}
