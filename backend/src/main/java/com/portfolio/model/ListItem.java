package com.portfolio.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.MappedSuperclass;
import lombok.Getter;
import lombok.Setter;

/** Every list item can be reordered and hidden without being deleted. */
@MappedSuperclass
@Getter
@Setter
public abstract class ListItem extends BaseEntity {
  @JsonProperty(value = "order", access = JsonProperty.Access.READ_ONLY)
  private int sortOrder;

  private boolean published = true;
}
