package com.portfolio.exception;

import java.util.List;
import org.springframework.http.HttpStatus;

/** An expected failure with the HTTP status and message the client should see. */
public class ApiException extends RuntimeException {
  private final HttpStatus status;
  private final transient Object details;

  public ApiException(HttpStatus status, String message, Object details) {
    super(message);
    this.status = status;
    this.details = details;
  }

  public HttpStatus status() { return status; }

  public Object details() { return details; }

  public static ApiException badRequest(String m) { return new ApiException(HttpStatus.BAD_REQUEST, m, null); }

  public static ApiException invalid(String m, List<FieldIssue> issues) { return new ApiException(HttpStatus.BAD_REQUEST, m, issues); }

  public static ApiException unauthorized(String m) { return new ApiException(HttpStatus.UNAUTHORIZED, m, null); }

  public static ApiException forbidden(String m) { return new ApiException(HttpStatus.FORBIDDEN, m, null); }

  public static ApiException notFoundDefault() { return notFound("Not found"); }

  public static ApiException notFound(String m) { return new ApiException(HttpStatus.NOT_FOUND, m, null); }

  public static ApiException conflict(String m, Object details) { return new ApiException(HttpStatus.CONFLICT, m, details); }

  public record FieldIssue(String path, String message) {}
}
