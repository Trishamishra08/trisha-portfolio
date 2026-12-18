package com.portfolio.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "stats")
@Getter
@Setter
public class Stat extends ListItem {
  @Column(name = "stat_value") @PositiveOrZero private double value;
  @Size(max = 4) private String suffix = "";
  @NotBlank @Size(max = 60) private String label;
}
