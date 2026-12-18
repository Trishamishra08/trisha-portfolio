package com.portfolio.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.portfolio.exception.ApiException;
import com.portfolio.exception.GlobalExceptionHandler;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import java.util.Set;
import org.springframework.stereotype.Component;

/** Applies a JSON body onto an entity (only the fields present) and checks the entity's validation rules. */
@Component
public class EntityBinder {
  private final ObjectMapper mapper;
  private final Validator validator;

  public EntityBinder(ObjectMapper mapper, Validator validator) {
    this.mapper = mapper;
    this.validator = validator;
  }

  public <T> T bind(T entity, JsonNode body) {
    if (body == null || !body.isObject()) throw ApiException.badRequest("Send a JSON object");
    try {
      return mapper.readerForUpdating(entity).readValue(body);
    } catch (java.io.IOException e) {
      throw ApiException.badRequest("Invalid value in request body");
    }
  }

  public void validate(Object entity) {
    Set<ConstraintViolation<Object>> violations = validator.validate(entity);
    if (!violations.isEmpty()) throw ApiException.invalid("Validation failed", GlobalExceptionHandler.issues(violations));
  }
}
