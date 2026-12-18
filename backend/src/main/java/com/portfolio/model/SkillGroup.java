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
@Table(name = "skill_groups")
@Getter
@Setter
public class SkillGroup extends ListItem {
  @NotBlank @Size(max = 60) private String title;
  @Convert(converter = StringListConverter.class) @Column(columnDefinition = "TEXT")
  @Size(max = 30) private List<@Size(max = 40) String> items = new ArrayList<>();
}
