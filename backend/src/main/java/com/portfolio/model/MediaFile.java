package com.portfolio.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import lombok.Getter;
import lombok.Setter;

/** The bytes of one uploaded file, when files are stored in the database. */
@Entity
@Table(name = "media_files")
@Getter
@Setter
public class MediaFile {
  /** "<uuid>.<ext>", the same as Media.publicId. */
  @Id private String name;
  private String mime;
  @Column(nullable = false) private byte[] data;
  @Column(name = "created_at", nullable = false) private OffsetDateTime createdAt = OffsetDateTime.now();
}
