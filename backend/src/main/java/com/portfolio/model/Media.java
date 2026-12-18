package com.portfolio.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "media")
@Getter
@Setter
public class Media extends BaseEntity {
  private String url;
  private String publicId;
  private String provider;
  private String mime;
  private String format;
  private int width;
  private int height;
  private long bytes;
  private String alt = "";

  /** Tiny base64 image used as a blur placeholder while the real one loads. */
  @Column(columnDefinition = "TEXT")
  private String lqip;

  private String originalName;
}
