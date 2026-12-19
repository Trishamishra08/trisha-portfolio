package com.portfolio.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.portfolio.model.ListItem;
import com.portfolio.model.Project;
import com.portfolio.model.Section;
import com.portfolio.model.ServiceItem;
import com.portfolio.model.Settings;
import com.portfolio.model.SkillGroup;
import com.portfolio.model.Stat;
import com.portfolio.model.Step;
import com.portfolio.model.TimelineItem;
import com.portfolio.repository.ListRepository;
import com.portfolio.repository.ProjectRepository;
import com.portfolio.repository.SectionRepository;
import com.portfolio.repository.ServiceRepository;
import com.portfolio.repository.SettingsRepository;
import com.portfolio.repository.SkillGroupRepository;
import com.portfolio.repository.SnapshotRepository;
import com.portfolio.repository.StatRepository;
import com.portfolio.repository.StepRepository;
import com.portfolio.repository.TimelineRepository;
import java.io.IOException;
import java.io.InputStream;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.function.Supplier;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Loads the frontend's bundled content (frontend/src/content/site.json, copied into the jar at build
 * time) into an EMPTY database. It never overwrites existing content, so admin edits are safe.
 */
@Service
public class SeedService {
  private static final Logger log = LoggerFactory.getLogger(SeedService.class);

  private final SettingsRepository settings;
  private final SectionRepository sections;
  private final ProjectRepository projects;
  private final ServiceRepository services;
  private final SkillGroupRepository skills;
  private final StepRepository steps;
  private final TimelineRepository timeline;
  private final StatRepository stats;
  private final SnapshotRepository snapshots;
  private final EntityBinder binder;
  private final PublishService publisher;
  private final ObjectMapper mapper;

  public SeedService(SettingsRepository settings, SectionRepository sections, ProjectRepository projects, ServiceRepository services, SkillGroupRepository skills, StepRepository steps, TimelineRepository timeline, StatRepository stats, SnapshotRepository snapshots, EntityBinder binder, PublishService publisher, ObjectMapper mapper) {
    this.settings = settings;
    this.sections = sections;
    this.projects = projects;
    this.services = services;
    this.skills = skills;
    this.steps = steps;
    this.timeline = timeline;
    this.stats = stats;
    this.snapshots = snapshots;
    this.binder = binder;
    this.publisher = publisher;
    this.mapper = mapper;
  }

  /** Returns true if it seeded. */
  @Transactional
  public boolean seedIfEmpty() throws IOException {
    if (settings.count() > 0) return false;
    JsonNode site;
    try (InputStream in = new ClassPathResource("seed/site.json").getInputStream()) {
      site = mapper.readTree(in);
    }

    // images are not carried over: they are uploaded through the admin panel
    ObjectNode s = ((ObjectNode) site.get("settings").deepCopy());
    s.remove("resume");
    s.remove("ogImage");
    Settings st = binder.bind(new Settings(), s);
    binder.validate(st);
    settings.save(st);

    int order = 0;
    for (JsonNode n : site.get("sections")) {
      Section sec = new Section();
      sec.setKey(n.get("key").asText());
      sec.setSortOrder(order++);
      sec.setEnabled(n.path("enabled").asBoolean(true));
      sec.setNavLabel(n.path("navLabel").asText(""));
      sec.setLabel(n.path("label").asText(""));
      sec.setTitle(n.path("title").asText(""));
      sec.setContent(mapper.convertValue(n.path("content"), new com.fasterxml.jackson.core.type.TypeReference<LinkedHashMap<String, Object>>() {}));
      sections.save(sec);
    }

    fill(site.get("projects"), Project::new, projects, "cover", "clip", "screens");
    fill(site.get("services"), ServiceItem::new, services);
    fill(site.get("skillGroups"), SkillGroup::new, skills);
    fill(site.get("steps"), Step::new, steps);
    fill(site.get("timeline"), TimelineItem::new, timeline);
    fill(site.get("stats"), Stat::new, stats);

    if (snapshots.count() == 0) publisher.publish(null, "Initial content from seed");
    log.info("seeded the database from the bundled site.json");
    return true;
  }

  private <E extends ListItem> void fill(JsonNode items, Supplier<E> blank, ListRepository<E> repo, String... drop) {
    int order = 0;
    for (JsonNode n : items) {
      ObjectNode copy = ((ObjectNode) n.deepCopy());
      for (String d : drop) copy.remove(d);
      E item = binder.bind(blank.get(), copy);
      binder.validate(item);
      item.setSortOrder(order++);
      repo.save(item);
    }
  }
}
