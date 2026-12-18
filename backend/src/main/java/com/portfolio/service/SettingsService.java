package com.portfolio.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.portfolio.exception.ApiException;
import com.portfolio.model.Settings;
import com.portfolio.repository.SettingsRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class SettingsService {
  private final SettingsRepository repo;
  private final EntityBinder binder;
  private final MediaService media;

  public SettingsService(SettingsRepository repo, EntityBinder binder, MediaService media) {
    this.repo = repo;
    this.binder = binder;
    this.media = media;
  }

  @Transactional(readOnly = true)
  public Settings get() {
    return repo.findFirstByOrderByIdAsc().orElseThrow(() -> ApiException.notFound("Site settings missing: start the app with seeding enabled"));
  }

  public Settings update(JsonNode body) {
    Settings s = get();
    binder.bind(s, body);
    binder.validate(s);
    media.requireExists(s.getResume(), "resume");
    media.requireExists(s.getOgImage(), "ogImage");
    return repo.save(s);
  }
}
