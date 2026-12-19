package com.portfolio.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

/** Everything configurable, validated at startup so a bad deploy fails fast. */
@Validated
@ConfigurationProperties(prefix = "app")
public record AppProperties(
    @NotBlank String publicUrl,
    @NotBlank String uploadDir,
    /** "database" (default): uploaded files are kept in the database; "local": in UPLOAD_DIR. */
    @DefaultValue("database") @jakarta.validation.constraints.Pattern(regexp = "database|local", message = "STORAGE must be database or local") String storage,
    List<String> corsOrigins,
    boolean cookieSecure,
    /** Strict when site, admin and API share one domain; None when admin and API are on different sites (e.g. vercel.app + onrender.com). */
    @DefaultValue("Strict") @jakarta.validation.constraints.Pattern(regexp = "Strict|Lax|None", message = "COOKIE_SAME_SITE must be Strict, Lax or None") String cookieSameSite,
    @Size(min = 16, message = "IP_HASH_SALT must be at least 16 characters") String ipHashSalt,
    @Valid Jwt jwt,
    Seed seed,
    Admin admin,
    Mail mail,
    String vercelDeployHook,
    RateLimit rateLimit) {

  public record Jwt(
      @Size(min = 32, message = "JWT_ACCESS_SECRET must be at least 32 characters") String accessSecret,
      @Size(min = 32, message = "JWT_REFRESH_SECRET must be at least 32 characters") String refreshSecret) {}

  public record Seed(boolean enabled) {}

  public record Admin(String email, String password) {}

  public record Mail(String resendApiKey, String notifyEmail, String from) {}

  public record RateLimit(@DefaultValue("10") int login, @DefaultValue("5") int message, @DefaultValue("300") int api) {}
}
