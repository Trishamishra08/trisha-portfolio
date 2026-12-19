package com.portfolio.exception;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.portfolio.exception.ApiException.FieldIssue;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

/** Turns every failure into { success: false, message, details? } with the right status. */
@RestControllerAdvice
public class GlobalExceptionHandler {
  private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

  public static Map<String, Object> body(String message, Object details) {
    Map<String, Object> m = new LinkedHashMap<>();
    m.put("success", false);
    m.put("message", message);
    if (details != null) m.put("details", details);
    return m;
  }

  /** Used by servlet filters, which run outside Spring MVC's exception handling. */
  public static void write(ObjectMapper mapper, HttpServletResponse res, HttpStatus status, String message) throws IOException {
    res.setStatus(status.value());
    res.setContentType("application/json");
    res.setCharacterEncoding("UTF-8");
    mapper.writeValue(res.getWriter(), body(message, null));
  }

  private static ResponseEntity<Map<String, Object>> reply(HttpStatus status, String message, Object details) {
    return ResponseEntity.status(status).body(body(message, details));
  }

  /** "stack[0]" → "stack.0", matching the paths the admin forms use. */
  private static String path(String p) {
    return p.replaceAll("\\[(\\d+)]", ".$1").replaceAll("\\.<[^>]*>", "");
  }

  public static List<FieldIssue> issues(Set<? extends ConstraintViolation<?>> violations) {
    return violations.stream().map(v -> new FieldIssue(path(v.getPropertyPath().toString()), v.getMessage())).sorted(java.util.Comparator.comparing(FieldIssue::path)).toList();
  }

  @ExceptionHandler(ApiException.class)
  ResponseEntity<Map<String, Object>> api(ApiException e) {
    return reply(e.status(), e.getMessage(), e.details());
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  ResponseEntity<Map<String, Object>> invalidBody(MethodArgumentNotValidException e) {
    List<FieldIssue> list = e.getBindingResult().getFieldErrors().stream().map(f -> new FieldIssue(f.getField(), f.getDefaultMessage())).toList();
    return reply(HttpStatus.BAD_REQUEST, "Validation failed", list);
  }

  @ExceptionHandler(ConstraintViolationException.class)
  ResponseEntity<Map<String, Object>> constraint(ConstraintViolationException e) {
    return reply(HttpStatus.BAD_REQUEST, "Validation failed", issues(e.getConstraintViolations()));
  }

  @ExceptionHandler(HttpMessageNotReadableException.class)
  ResponseEntity<Map<String, Object>> unreadable(HttpMessageNotReadableException e) {
    return reply(HttpStatus.BAD_REQUEST, "Malformed JSON", null);
  }

  @ExceptionHandler(DataIntegrityViolationException.class)
  ResponseEntity<Map<String, Object>> integrity(DataIntegrityViolationException e) {
    log.debug("integrity violation", e);
    return reply(HttpStatus.CONFLICT, "Already exists, or refers to something that doesn't", null);
  }

  @ExceptionHandler(MaxUploadSizeExceededException.class)
  ResponseEntity<Map<String, Object>> tooBig(MaxUploadSizeExceededException e) {
    return reply(HttpStatus.PAYLOAD_TOO_LARGE, "File is too large (videos up to 25 MB, other files 5 MB)", null);
  }

  @ExceptionHandler(MissingServletRequestPartException.class)
  ResponseEntity<Map<String, Object>> missingPart(MissingServletRequestPartException e) {
    return reply(HttpStatus.BAD_REQUEST, "Attach a file in the \"file\" field", null);
  }

  @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
  ResponseEntity<Map<String, Object>> method(HttpRequestMethodNotSupportedException e) {
    return reply(HttpStatus.METHOD_NOT_ALLOWED, e.getMessage(), null);
  }

  @ExceptionHandler(NoResourceFoundException.class)
  ResponseEntity<Map<String, Object>> noRoute(NoResourceFoundException e) {
    return reply(HttpStatus.NOT_FOUND, "No route for " + e.getHttpMethod() + " /" + e.getResourcePath(), null);
  }

  @ExceptionHandler(Exception.class)
  ResponseEntity<Map<String, Object>> unexpected(Exception e) {
    log.error("unhandled error", e);
    return reply(HttpStatus.INTERNAL_SERVER_ERROR, "Something went wrong", null);
  }
}
