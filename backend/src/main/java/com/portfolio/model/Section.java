package com.portfolio.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.AttributeOverrides;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.LinkedHashMap;
import java.util.Map;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** One block of the page. `content` is a JSON object whose allowed fields depend on the key. */
@Entity
@Table(name = "sections")
@Getter
@Setter
public class Section extends BaseEntity {
  @Column(name = "section_key", nullable = false, unique = true, updatable = false)
  @JsonProperty("key")
  private String key;

  @JsonProperty("order")
  private int sortOrder;

  private boolean enabled = true;
  private String navLabel = "";
  private String label = "";
  private String title = "";

  @Convert(converter = JsonMapConverter.class)
  @Column(columnDefinition = "TEXT")
  private Map<String, Object> content = new LinkedHashMap<>();

  @Embedded
  @AttributeOverrides({@AttributeOverride(name = "portrait", column = @Column(name = "portrait_id")), @AttributeOverride(name = "banner", column = @Column(name = "banner_id"))})
  private Images images = new Images();

  /** Hibernate loads an embedded object as null when all its columns are null; callers should never see that. */
  public Images getImages() {
    if (images == null) images = new Images();
    return images;
  }

  @Embeddable @Getter @Setter @NoArgsConstructor
  public static class Images {
    @JsonSerialize(using = ToStringSerializer.class) private Long portrait;
    @JsonSerialize(using = ToStringSerializer.class) private Long banner;
  }
}
