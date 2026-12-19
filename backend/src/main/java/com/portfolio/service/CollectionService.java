package com.portfolio.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.portfolio.exception.ApiException;
import com.portfolio.model.HasCover;
import com.portfolio.model.ListItem;
import com.portfolio.model.Project;
import com.portfolio.model.ServiceItem;
import com.portfolio.model.SkillGroup;
import com.portfolio.model.Stat;
import com.portfolio.model.Step;
import com.portfolio.model.TimelineItem;
import com.portfolio.repository.ListRepository;
import com.portfolio.repository.ProjectRepository;
import com.portfolio.repository.ServiceRepository;
import com.portfolio.repository.SkillGroupRepository;
import com.portfolio.repository.StatRepository;
import com.portfolio.repository.StepRepository;
import com.portfolio.repository.TimelineRepository;
import com.portfolio.util.Ids;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Supplier;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** CRUD + reorder shared by every list collection (projects, services, skills, steps, timeline, stats). */
@Service
@Transactional
public class CollectionService {
  /** One list collection: its URL name, how to make a blank item, and its repository. */
  public record Def<E extends ListItem>(String name, Supplier<E> blank, ListRepository<E> repo) {}

  private final Map<String, Def<?>> defs = new LinkedHashMap<>();
  private final EntityBinder binder;
  private final MediaService media;

  public CollectionService(ProjectRepository projects, ServiceRepository services, SkillGroupRepository skills, StepRepository steps, TimelineRepository timeline, StatRepository stats, EntityBinder binder, MediaService media) {
    this.binder = binder;
    this.media = media;
    add(new Def<>("projects", Project::new, projects));
    add(new Def<>("services", ServiceItem::new, services));
    add(new Def<>("skills", SkillGroup::new, skills));
    add(new Def<>("steps", Step::new, steps));
    add(new Def<>("timeline", TimelineItem::new, timeline));
    add(new Def<>("stats", Stat::new, stats));
  }

  private void add(Def<?> d) {
    defs.put(d.name(), d);
  }

  public Def<?> def(String name) {
    Def<?> d = defs.get(name);
    if (d == null) throw ApiException.notFound("Unknown collection \"" + name + "\"");
    return d;
  }

  public Set<String> names() {
    return defs.keySet();
  }

  @Transactional(readOnly = true)
  public List<? extends ListItem> list(String name) {
    return def(name).repo().findAllByOrderBySortOrderAscIdAsc();
  }

  @Transactional(readOnly = true)
  public ListItem get(String name, String id) {
    return find(def(name), Ids.parse(id));
  }

  public ListItem create(String name, JsonNode body) {
    return doCreate(def(name), body);
  }

  public ListItem update(String name, String id, JsonNode patch) {
    return doUpdate(def(name), Ids.parse(id), patch);
  }

  public void remove(String name, String id) {
    doRemove(def(name), Ids.parse(id));
  }

  public List<? extends ListItem> reorder(String name, List<String> ids) {
    return doReorder(def(name), ids);
  }

  /* generic helpers: calling them with a Def<?> lets the compiler capture the item type */

  private <E extends ListItem> E find(Def<E> d, long id) {
    return d.repo().findById(id).orElseThrow(ApiException::notFoundDefault);
  }

  private <E extends ListItem> E doCreate(Def<E> d, JsonNode body) {
    E item = d.blank().get();
    binder.bind(item, body);
    binder.validate(item);
    checkCover(item);
    item.setSortOrder(d.repo().findFirstByOrderBySortOrderDesc().map(l -> l.getSortOrder() + 1).orElse(0));
    return save(d, item);
  }

  private <E extends ListItem> E doUpdate(Def<E> d, long id, JsonNode patch) {
    E item = find(d, id);
    binder.bind(item, patch);
    binder.validate(item);
    checkCover(item);
    return save(d, item);
  }

  private <E extends ListItem> void doRemove(Def<E> d, long id) {
    d.repo().delete(find(d, id));
  }

  private <E extends ListItem> List<E> doReorder(Def<E> d, List<String> rawIds) {
    List<Long> ids = rawIds.stream().map(Ids::parse).toList();
    List<E> all = d.repo().findAllByOrderBySortOrderAscIdAsc();
    if (new HashSet<>(ids).size() != ids.size() || ids.size() != all.size() || !all.stream().allMatch(i -> ids.contains(i.getId()))) {
      throw ApiException.badRequest("Send every item id exactly once");
    }
    for (E item : all) item.setSortOrder(ids.indexOf(item.getId()));
    d.repo().saveAll(all);
    return d.repo().findAllByOrderBySortOrderAscIdAsc();
  }

  private <E extends ListItem> E save(Def<E> d, E item) {
    try {
      return d.repo().saveAndFlush(item); // flush now so a duplicate slug is reported as 409 here
    } catch (DataIntegrityViolationException e) {
      throw ApiException.conflict("Already exists", null);
    }
  }

  private void checkCover(ListItem item) {
    if (item instanceof HasCover c) media.requireExists(c.getCover(), "cover");
    if (item instanceof Project p) {
      media.requireKind(p.getClip(), "clip", "video/", "Choose a video for the clip");
      for (String s : p.getScreens()) media.requireKind(Long.parseLong(s), "screens", "image/", "Screens must be images");
    }
  }
}
