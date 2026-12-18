package com.portfolio.controller.admin;

import com.fasterxml.jackson.databind.JsonNode;
import com.portfolio.dto.Dtos.OrderRequest;
import com.portfolio.service.CollectionService;
import com.portfolio.util.Api;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * One controller for all six list collections: GET / · POST / · PUT /order · GET/PATCH/DELETE /:id.
 * The name in the URL picks the collection; the service does the rest.
 */
@RestController
@RequestMapping("/api/v1/admin/{collection:projects|services|skills|steps|timeline|stats}")
public class AdminCollectionController {
  private final CollectionService collections;

  public AdminCollectionController(CollectionService collections) {
    this.collections = collections;
  }

  @GetMapping
  public ResponseEntity<?> list(@PathVariable String collection) {
    return Api.ok(collections.list(collection));
  }

  @PostMapping
  public ResponseEntity<?> create(@PathVariable String collection, @RequestBody JsonNode body) {
    return Api.created(collections.create(collection, body));
  }

  @PutMapping("/order")
  public ResponseEntity<?> reorder(@PathVariable String collection, @Valid @RequestBody OrderRequest body) {
    return Api.ok(collections.reorder(collection, body.ids()));
  }

  @GetMapping("/{id}")
  public ResponseEntity<?> get(@PathVariable String collection, @PathVariable String id) {
    return Api.ok(collections.get(collection, id));
  }

  @PatchMapping("/{id}")
  public ResponseEntity<?> update(@PathVariable String collection, @PathVariable String id, @RequestBody JsonNode body) {
    return Api.ok(collections.update(collection, id, body));
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<?> remove(@PathVariable String collection, @PathVariable String id) {
    collections.remove(collection, id);
    return Api.ok(null);
  }
}
