package com.portfolio.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "steps")
@Getter
@Setter
public class Step extends ListItem {
  @NotBlank @Size(max = 80) private String title;
  @Size(max = 400) private String body = "";
}
