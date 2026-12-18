package com.portfolio.util;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

/** One response envelope for the whole API: { success, data } or { success: false, message }. */
public final class Api {
  private Api() {}

  public record Envelope<T>(boolean success, T data) {}

  public static <T> ResponseEntity<Envelope<T>> ok(T data) {
    return ResponseEntity.ok(new Envelope<>(true, data));
  }

  public static <T> ResponseEntity<Envelope<T>> created(T data) {
    return ResponseEntity.status(HttpStatus.CREATED).body(new Envelope<>(true, data));
  }
}
