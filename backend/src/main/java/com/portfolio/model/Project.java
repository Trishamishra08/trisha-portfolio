package com.portfolio.model;

import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "projects")
@Getter
@Setter
public class Project extends ListItem implements HasCover {
  @NotBlank @Size(max = 60) @Pattern(regexp = "^[a-z0-9-]*$", message = "Use lowercase letters, digits and hyphens")
  private String slug;
  @NotBlank @Size(max = 60) private String name;
  @Size(max = 120) private String kind = "";
  @Pattern(regexp = Settings.OPT_URL, message = "Must be a valid URL") @Size(max = 500) private String url = "";
  @Column(name = "period_text") @Size(max = 40) private String period = "";
  @Size(max = 40) private String commits = "";
  @Size(max = 80) private String role = "";
  @Size(max = 700) private String summary = "";

  @Convert(converter = StringListConverter.class) @Column(columnDefinition = "TEXT")
  @Size(max = 20) private List<@Size(max = 30) String> stack = new ArrayList<>();

  @Convert(converter = StringListConverter.class) @Column(columnDefinition = "TEXT")
  @Size(max = 6) private List<@Size(max = 220) String> highlights = new ArrayList<>();

  @Pattern(regexp = "brand|cream|ink", message = "Choose brand, cream or ink") private String accent = "brand";
  /** A built-in CSS mock-up, or "image" to show the uploaded cover. */
  @Pattern(regexp = "exnshop|jaipurio|sada|image", message = "Unknown mock-up") private String mockup = "image";

  @Column(name = "cover_id") @JsonSerialize(using = ToStringSerializer.class) private Long cover;
}
