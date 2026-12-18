package com.portfolio.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonMerge;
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
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** One row holding identity and global copy. Validation here is what the admin form's rules mirror. */
@Entity
@Table(name = "site_settings")
@JsonIgnoreProperties("id")
@Getter
@Setter
public class Settings extends BaseEntity {
  public static final String OPT_URL = "^$|^https?://\\S+$";
  public static final String OPT_EMAIL = "^$|^[^@\\s]+@[^@\\s]+\\.[^@\\s]{2,}$";

  @NotBlank @Size(max = 40) private String firstName = "";
  @NotBlank @Size(max = 40) private String lastName = "";
  @Size(max = 80) private String role = "";
  @Size(max = 80) private String stack = "";
  @Size(max = 4) private String monogram = "";

  @Valid @JsonMerge @Embedded
  @AttributeOverrides({@AttributeOverride(name = "on", column = @Column(name = "availability_on")), @AttributeOverride(name = "text", column = @Column(name = "availability_text"))})
  private Availability availability = new Availability();

  @Valid @JsonMerge @Embedded
  @AttributeOverrides({@AttributeOverride(name = "email", column = @Column(name = "social_email")), @AttributeOverride(name = "github", column = @Column(name = "social_github")), @AttributeOverride(name = "linkedin", column = @Column(name = "social_linkedin"))})
  private Socials socials = new Socials();

  @Valid @JsonMerge @Embedded
  @AttributeOverrides({@AttributeOverride(name = "title", column = @Column(name = "seo_title")), @AttributeOverride(name = "description", column = @Column(name = "seo_description"))})
  private Seo seo = new Seo();

  @Convert(converter = StringListConverter.class)
  @Column(columnDefinition = "TEXT")
  @Size(max = 30) private List<@Size(max = 30) String> marquee = new ArrayList<>();

  @Size(max = 120) private String preloaderText = "";
  @Size(max = 120) private String footerText = "";

  @Column(name = "resume_id") @JsonSerialize(using = ToStringSerializer.class) private Long resume;
  @Column(name = "og_image_id") @JsonSerialize(using = ToStringSerializer.class) private Long ogImage;

  @Embeddable @Getter @Setter @NoArgsConstructor
  public static class Availability {
    private boolean on = true;
    @Size(max = 80) private String text = "";
  }

  @Embeddable @Getter @Setter @NoArgsConstructor
  public static class Socials {
    @Pattern(regexp = OPT_EMAIL, message = "Must be a valid email") @Size(max = 200) private String email = "";
    @Pattern(regexp = OPT_URL, message = "Must be a valid URL") @Size(max = 500) private String github = "";
    @Pattern(regexp = OPT_URL, message = "Must be a valid URL") @Size(max = 500) private String linkedin = "";
  }

  @Embeddable @Getter @Setter @NoArgsConstructor
  public static class Seo {
    @Size(max = 120) private String title = "";
    @Size(max = 300) private String description = "";
  }
}
