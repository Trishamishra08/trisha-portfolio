package com.portfolio.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.Setter;

/** Never serialised directly: see dto.AdminView. */
@Entity
@Table(name = "admins")
@Getter
@Setter
public class Admin extends BaseEntity {
  @Column(nullable = false, unique = true)
  private String email;

  @Column(nullable = false)
  private String passwordHash;

  private int failedAttempts;
  private Instant lockUntil;

  /** Bumped on logout or password change: invalidates every refresh token issued before. */
  private int tokenVersion;

  private Instant lastLoginAt;
}
