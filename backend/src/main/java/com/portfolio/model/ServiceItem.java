package com.portfolio.model;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "services")
@Getter
@Setter
public class ServiceItem extends ListItem {
  @NotBlank @Size(max = 80) private String title;
  @Size(max = 400) private String body = "";
  @Convert(converter = StringListConverter.class) @Column(columnDefinition = "TEXT")
  @Size(max = 6) private List<@Size(max = 30) String> tags = new ArrayList<>();
}
