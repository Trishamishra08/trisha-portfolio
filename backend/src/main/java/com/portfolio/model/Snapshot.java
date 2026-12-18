package com.portfolio.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

/** A published copy of the whole site. The newest is what visitors see; older ones are revision history. */
@Entity
@Table(name = "snapshots")
@Getter
@Setter
public class Snapshot extends BaseEntity {
  @Column(name = "site_data", nullable = false, columnDefinition = "TEXT")
  private String siteData;

  private Long publishedBy;
  private String note = "";
}
