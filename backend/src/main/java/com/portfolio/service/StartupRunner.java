package com.portfolio.service;

import com.portfolio.config.AppProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/** On start: fill an empty database from the bundled content, and create the first admin if configured. */
@Component
public class StartupRunner implements ApplicationRunner {
  private static final Logger log = LoggerFactory.getLogger(StartupRunner.class);

  private final AppProperties props;
  private final SeedService seed;
  private final AuthService auth;

  public StartupRunner(AppProperties props, SeedService seed, AuthService auth) {
    this.props = props;
    this.seed = seed;
    this.auth = auth;
  }

  @Override
  public void run(ApplicationArguments args) throws Exception {
    if (props.seed() != null && props.seed().enabled()) seed.seedIfEmpty();
    var admin = props.admin();
    if (admin != null && admin.email() != null && !admin.email().isBlank() && admin.password() != null && !admin.password().isBlank()) {
      switch (auth.ensureAdmin(admin.email(), admin.password())) {
        case CREATED -> log.info("created admin {}", admin.email());
        case PASSWORD_CHANGED -> log.info("updated the password of admin {}", admin.email());
        case UNCHANGED -> { }
      }
    }
  }
}
