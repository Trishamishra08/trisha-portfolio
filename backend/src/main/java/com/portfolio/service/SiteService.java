package com.portfolio.service;

import com.portfolio.dto.Dtos.MediaRef;
import com.portfolio.exception.ApiException;
import com.portfolio.model.Media;
import com.portfolio.model.Project;
import com.portfolio.model.Section;
import com.portfolio.model.Settings;
import com.portfolio.repository.MediaRepository;
import com.portfolio.repository.ProjectRepository;
import com.portfolio.repository.SectionRepository;
import com.portfolio.repository.ServiceRepository;
import com.portfolio.repository.SettingsRepository;
import com.portfolio.repository.SkillGroupRepository;
import com.portfolio.repository.StatRepository;
import com.portfolio.repository.StepRepository;
import com.portfolio.repository.TimelineRepository;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The "view" of the public site: assembles it from the database with every image id resolved to
 * its URL and size. Internal fields (ids, order, published flags, timestamps) never appear.
 * The result is exactly what the React site renders (frontend/src/content/site.json has the same shape).
 */
@Service
@Transactional(readOnly = true)
public class SiteService {
  private final SettingsRepository settings;
  private final SectionRepository sections;
  private final ProjectRepository projects;
  private final ServiceRepository services;
  private final SkillGroupRepository skills;
  private final StepRepository steps;
  private final TimelineRepository timeline;
  private final StatRepository stats;
  private final MediaRepository media;
  private final SectionContentRules rules;

  public SiteService(SettingsRepository settings, SectionRepository sections, ProjectRepository projects, ServiceRepository services, SkillGroupRepository skills, StepRepository steps, TimelineRepository timeline, StatRepository stats, MediaRepository media, SectionContentRules rules) {
    this.settings = settings;
    this.sections = sections;
    this.projects = projects;
    this.services = services;
    this.skills = skills;
    this.steps = steps;
    this.timeline = timeline;
    this.stats = stats;
    this.media = media;
    this.rules = rules;
  }

  /** Published items and enabled sections only. */
  public Map<String, Object> build() {
    Settings s = settings.findFirstByOrderByIdAsc().orElseThrow(() -> ApiException.conflict("Site settings missing", null));
    List<Section> secs = sections.findByEnabledTrueOrderBySortOrderAscIdAsc();
    List<Project> projs = projects.findByPublishedTrueOrderBySortOrderAscIdAsc();

    // one query for every referenced image
    Set<Long> ids = new HashSet<>();
    ids.add(s.getResume());
    ids.add(s.getOgImage());
    secs.forEach(x -> { ids.add(x.getImages().getPortrait()); ids.add(x.getImages().getBanner()); });
    projs.forEach(p -> {
      ids.add(p.getCover());
      ids.add(p.getClip());
      p.getScreens().forEach(x -> ids.add(Long.parseLong(x)));
    });
    ids.remove(null);
    Map<Long, MediaRef> refs = media.findAllById(ids).stream().collect(Collectors.toMap(Media::getId, MediaRef::of));
    Function<Long, MediaRef> ref = id -> id == null ? null : refs.get(id);

    Map<String, Object> site = new LinkedHashMap<>();
    site.put("settings", settingsView(s, ref));
    site.put("sections", secs.stream().map(x -> sectionView(x, ref)).toList());
    site.put("projects", projs.stream().map(p -> projectView(p, ref)).toList());
    site.put("services", list(services.findByPublishedTrueOrderBySortOrderAscIdAsc(), i -> map("title", i.getTitle(), "body", i.getBody(), "tags", i.getTags())));
    site.put("skillGroups", list(skills.findByPublishedTrueOrderBySortOrderAscIdAsc(), i -> map("title", i.getTitle(), "items", i.getItems())));
    site.put("steps", list(steps.findByPublishedTrueOrderBySortOrderAscIdAsc(), i -> map("title", i.getTitle(), "body", i.getBody())));
    site.put("timeline", list(timeline.findByPublishedTrueOrderBySortOrderAscIdAsc(), i -> map("when", i.getWhen(), "title", i.getTitle(), "sub", i.getSub(), "body", i.getBody())));
    site.put("stats", list(stats.findByPublishedTrueOrderBySortOrderAscIdAsc(), i -> map("value", i.getValue(), "suffix", i.getSuffix(), "label", i.getLabel())));
    return site;
  }

  private static <T> List<Map<String, Object>> list(Collection<T> items, Function<T, Map<String, Object>> f) {
    return new ArrayList<>(items.stream().map(f).toList());
  }

  private static Map<String, Object> map(Object... kv) {
    Map<String, Object> m = new LinkedHashMap<>();
    for (int i = 0; i < kv.length; i += 2) m.put((String) kv[i], kv[i + 1]);
    return m;
  }

  private static Map<String, Object> settingsView(Settings s, Function<Long, MediaRef> ref) {
    return map(
        "firstName", s.getFirstName(), "lastName", s.getLastName(), "role", s.getRole(), "stack", s.getStack(), "monogram", s.getMonogram(),
        "availability", map("on", s.getAvailability().isOn(), "text", s.getAvailability().getText()),
        "socials", map("email", s.getSocials().getEmail(), "github", s.getSocials().getGithub(), "linkedin", s.getSocials().getLinkedin()),
        "seo", map("title", s.getSeo().getTitle(), "description", s.getSeo().getDescription()),
        "marquee", s.getMarquee(), "preloaderText", s.getPreloaderText(), "footerText", s.getFooterText(),
        "resume", ref.apply(s.getResume()), "ogImage", ref.apply(s.getOgImage()));
  }

  private Map<String, Object> sectionView(Section s, Function<Long, MediaRef> ref) {
    Map<String, Object> content;
    try {
      content = rules.validate(s.getKey(), s.getContent(), true);
    } catch (ApiException e) {
      throw ApiException.conflict("Section \"" + s.getKey() + "\" has incomplete content", e.details());
    }
    return map("key", s.getKey(), "enabled", true, "navLabel", s.getNavLabel(), "label", s.getLabel(), "title", s.getTitle(), "content", content,
        "images", map("portrait", ref.apply(s.getImages().getPortrait()), "banner", ref.apply(s.getImages().getBanner())));
  }

  private static Map<String, Object> projectView(Project p, Function<Long, MediaRef> ref) {
    return map("slug", p.getSlug(), "name", p.getName(), "kind", p.getKind(), "url", p.getUrl(), "period", p.getPeriod(), "commits", p.getCommits(), "role", p.getRole(),
        "summary", p.getSummary(), "stack", p.getStack(), "highlights", p.getHighlights(), "accent", p.getAccent(), "mockup", p.getMockup(), "cover", ref.apply(p.getCover()),
        "clip", ref.apply(p.getClip()), "screens", p.getScreens().stream().map(x -> ref.apply(Long.parseLong(x))).filter(java.util.Objects::nonNull).toList(),
        "screenStyle", p.getScreenStyle());
  }
}
