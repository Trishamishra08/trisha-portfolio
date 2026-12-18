package com.portfolio.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "timeline_items")
@Getter
@Setter
public class TimelineItem extends ListItem {
  @Column(name = "when_text") @Size(max = 40) private String when = "";
  @NotBlank @Size(max = 80) private String title;
  @Column(name = "sub_title") @Size(max = 160) private String sub = "";
  @Size(max = 400) private String body = "";
}
