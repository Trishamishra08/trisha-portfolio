package com.portfolio.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.databind.JsonNode;
import com.portfolio.model.Admin;
import com.portfolio.model.Media;
import com.portfolio.model.Message;
import com.portfolio.repository.SnapshotRepository;
import com.portfolio.util.Ids;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.Map;

/** Request bodies (validated) and response views (what the browser may see) in one place. */
public final class Dtos {
  private Dtos() {}

  private static final String EMAIL = "^[^@\\s]+@[^@\\s]+\\.[^@\\s]{2,}$";

  /* ───────── requests ───────── */

  public record LoginRequest(
      @NotBlank @Size(max = 200) @Pattern(regexp = EMAIL, message = "Must be a valid email") String email,
      @NotBlank @Size(min = 8, max = 200) String password) {}

  public record MessageRequest(
      @NotBlank @Size(max = 100) String name,
      @NotBlank @Size(max = 200) @Pattern(regexp = EMAIL, message = "Must be a valid email") String email,
      @NotBlank @Size(max = 5000) String message,
      /** Honeypot: real visitors never fill this hidden field. */
      @Size(max = 200) String website) {}

  public record MessageStatusRequest(@NotBlank @Pattern(regexp = "new|read|archived", message = "Use new, read or archived") String status) {}

  public record SectionPatch(
      Boolean enabled,
      @Size(max = 30) String navLabel,
      @Size(max = 60) String label,
      @Size(max = 120) String title,
      Map<String, Object> content,
      JsonNode images) {}

  public record SectionOrderRequest(@NotEmpty List<String> keys) {}

  public record OrderRequest(@NotEmpty @Size(max = 200) List<String> ids) {}

  public record PublishRequest(String note) {}

  /* ───────── views ───────── */

  public record AdminView(String id, String email, Instant lastLoginAt, Instant createdAt) {
    public static AdminView of(Admin a) {
      return new AdminView(Ids.str(a.getId()), a.getEmail(), a.getLastLoginAt(), a.getCreatedAt());
    }
  }

  public record MessageView(String id, String name, String email, String message, String status, Instant createdAt) {
    public static MessageView of(Message m) {
      return new MessageView(Ids.str(m.getId()), m.getName(), m.getEmail(), m.getMessage(), m.getStatus(), m.getCreatedAt());
    }
  }

  /** Admin's view of an uploaded file. */
  public record MediaView(String id, String url, String mime, String format, int width, int height, long bytes, String alt, String lqip, String originalName, Instant createdAt) {
    public static MediaView of(Media m) {
      return new MediaView(Ids.str(m.getId()), m.getUrl(), m.getMime(), m.getFormat(), m.getWidth(), m.getHeight(), m.getBytes(), m.getAlt(), m.getLqip(), m.getOriginalName(), m.getCreatedAt());
    }
  }

  /** Public shape of an image: only what the browser needs to render it. */
  @JsonInclude(JsonInclude.Include.NON_NULL)
  public record MediaRef(String id, String url, int width, int height, String alt, String format, String lqip) {
    public static MediaRef of(Media m) {
      return new MediaRef(Ids.str(m.getId()), m.getUrl(), m.getWidth(), m.getHeight(), m.getAlt() == null ? "" : m.getAlt(), m.getFormat(), m.getLqip());
    }
  }

  public record RevisionView(String id, Instant createdAt, String publishedBy, String note) {
    public static RevisionView of(SnapshotRepository.Summary s) {
      return new RevisionView(Ids.str(s.getId()), s.getCreatedAt(), Ids.str(s.getPublishedBy()), s.getNote() == null ? "" : s.getNote());
    }
  }
}
