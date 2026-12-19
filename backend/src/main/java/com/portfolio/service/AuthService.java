package com.portfolio.service;

import com.portfolio.exception.ApiException;
import com.portfolio.model.Admin;
import com.portfolio.repository.AdminRepository;
import com.portfolio.security.JwtService;
import io.jsonwebtoken.Claims;
import java.time.Instant;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AuthService {
  private static final int MAX_ATTEMPTS = 5;
  private static final long LOCK_SECONDS = 15 * 60;

  public record Session(Admin admin, String access, String refresh) {}

  private final AdminRepository admins;
  private final PasswordEncoder encoder;
  private final JwtService jwt;
  // compared against when the email is unknown, so response time doesn't reveal which emails exist
  private final String dummyHash;

  public AuthService(AdminRepository admins, PasswordEncoder encoder, JwtService jwt) {
    this.admins = admins;
    this.encoder = encoder;
    this.jwt = jwt;
    this.dummyHash = encoder.encode("not-a-real-password");
  }

  /** noRollbackFor: the failed-attempt counter must be saved even though we then throw. */
  @Transactional(noRollbackFor = ApiException.class)
  public Session login(String email, String password) {
    Admin admin = admins.findByEmail(email.toLowerCase(Locale.ROOT)).orElse(null);
    if (admin != null && admin.getLockUntil() != null && admin.getLockUntil().isAfter(Instant.now())) {
      throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Too many failed attempts. Try again in a few minutes.", null);
    }
    boolean valid = encoder.matches(password, admin != null ? admin.getPasswordHash() : dummyHash);
    if (admin == null || !valid) {
      if (admin != null) {
        admin.setFailedAttempts(admin.getFailedAttempts() + 1);
        if (admin.getFailedAttempts() >= MAX_ATTEMPTS) {
          admin.setLockUntil(Instant.now().plusSeconds(LOCK_SECONDS));
          admin.setFailedAttempts(0);
        }
        admins.save(admin);
      }
      throw new LoginFailed();
    }
    admin.setFailedAttempts(0);
    admin.setLockUntil(null);
    admin.setLastLoginAt(Instant.now());
    return session(admins.save(admin));
  }

  public Session refresh(String token) {
    Claims claims = jwt.verifyRefresh(token);
    Admin admin = admins.findById(Long.parseLong(claims.getSubject())).orElseThrow(() -> ApiException.unauthorized("Session expired"));
    Integer tv = claims.get("tv", Integer.class);
    if (tv == null || admin.getTokenVersion() != tv) throw ApiException.unauthorized("Session expired");
    return session(admin);
  }

  /** Invalidates every refresh token this admin holds. */
  public void logoutEverywhere(long adminId) {
    admins.findById(adminId).ifPresent(a -> {
      a.setTokenVersion(a.getTokenVersion() + 1);
      admins.save(a);
    });
  }

  @Transactional(readOnly = true)
  public Admin get(long id) {
    return admins.findById(id).orElseThrow(() -> ApiException.unauthorized("Unauthorized"));
  }

  /** The account the development settings create when nothing else is configured. */
  public static final String DEV_DEFAULT_EMAIL = "admin@example.com";

  public enum Ensured { CREATED, PASSWORD_CHANGED, UNCHANGED }

  /**
   * Makes the configured admin (ADMIN_EMAIL / ADMIN_PASSWORD) able to sign in: creates the account,
   * or sets its password when the configured one changed (signing it out everywhere). Once a real
   * admin is configured, the development default account is removed so its known password stops working.
   */
  @Transactional
  public Ensured ensureAdmin(String email, String password) {
    checkLength(password);
    String normalised = email.toLowerCase(Locale.ROOT);
    Ensured result = Ensured.UNCHANGED;
    var existing = admins.findByEmail(normalised);
    if (existing.isEmpty()) {
      createIfMissing(normalised, password);
      result = Ensured.CREATED;
    } else if (!encoder.matches(password, existing.get().getPasswordHash())) {
      Admin a = existing.get();
      a.setPasswordHash(encoder.encode(password));
      a.setTokenVersion(a.getTokenVersion() + 1);
      admins.save(a);
      result = Ensured.PASSWORD_CHANGED;
    }
    if (!normalised.equals(DEV_DEFAULT_EMAIL)) admins.findByEmail(DEV_DEFAULT_EMAIL).ifPresent(admins::delete);
    return result;
  }

  private static void checkLength(String password) {
    if (password.length() < 10) throw new IllegalArgumentException("ADMIN_PASSWORD must be at least 10 characters");
  }

  /** Creates the admin if missing. Returns whether it created one. */
  public boolean createIfMissing(String email, String password) {
    checkLength(password);
    String normalised = email.toLowerCase(Locale.ROOT);
    if (admins.findByEmail(normalised).isPresent()) return false;
    Admin a = new Admin();
    a.setEmail(normalised);
    a.setPasswordHash(encoder.encode(password));
    admins.save(a);
    return true;
  }

  private Session session(Admin admin) {
    return new Session(admin, jwt.access(admin), jwt.refresh(admin));
  }

  /** Same message for unknown email and wrong password. */
  public static class LoginFailed extends ApiException {
    public LoginFailed() {
      super(HttpStatus.UNAUTHORIZED, "Invalid email or password", null);
    }
  }
}
