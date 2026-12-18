package com.portfolio.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.portfolio.dto.Dtos.RevisionView;
import com.portfolio.exception.ApiException;
import com.portfolio.model.Snapshot;
import com.portfolio.repository.SnapshotRepository;
import com.portfolio.util.Ids;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Edits are drafts. Publishing freezes the whole site into a snapshot; older snapshots are the revision history. */
@Service
@Transactional
public class PublishService {
  private static final Logger log = LoggerFactory.getLogger(PublishService.class);

  private final SnapshotRepository snapshots;
  private final SiteService site;
  private final NotifyService notify;
  private final ObjectMapper mapper;

  public PublishService(SnapshotRepository snapshots, SiteService site, NotifyService notify, ObjectMapper mapper) {
    this.snapshots = snapshots;
    this.site = site;
    this.notify = notify;
    this.mapper = mapper;
  }

  public RevisionView publish(Long adminId, String note) {
    Snapshot s = new Snapshot();
    try {
      s.setSiteData(mapper.writeValueAsString(site.build()));
    } catch (JsonProcessingException e) {
      throw new IllegalStateException(e);
    }
    s.setPublishedBy(adminId);
    s.setNote(note == null ? "" : note.length() > 200 ? note.substring(0, 200) : note);
    s = snapshots.save(s);
    log.info("site published: snapshot {} by admin {}", s.getId(), adminId);
    notify.triggerDeploy();
    return summary(s);
  }

  /** The latest published site as JSON (with its version), or 404 if nothing was ever published. */
  @Transactional(readOnly = true)
  public Snapshot latest() {
    return snapshots.findFirstByOrderByIdDesc().orElseThrow(() -> ApiException.notFound("Nothing published yet"));
  }

  @Transactional(readOnly = true)
  public ObjectNode withVersion(Snapshot s) {
    try {
      ObjectNode node = (ObjectNode) mapper.readTree(s.getSiteData());
      node.put("version", String.valueOf(s.getId()));
      return node;
    } catch (JsonProcessingException e) {
      throw new IllegalStateException(e);
    }
  }

  @Transactional(readOnly = true)
  public List<RevisionView> revisions() {
    return snapshots.findTop30ByOrderByIdDesc().stream().map(RevisionView::of).toList();
  }

  /** Rolls the live site back by republishing an older snapshot's data as a new snapshot. */
  public RevisionView restore(String id, Long adminId) {
    Snapshot old = snapshots.findById(Ids.parse(id)).orElseThrow(() -> ApiException.notFound("Revision not found"));
    Snapshot s = new Snapshot();
    s.setSiteData(old.getSiteData());
    s.setPublishedBy(adminId);
    s.setNote("Restored " + id);
    s = snapshots.save(s);
    notify.triggerDeploy();
    return summary(s);
  }

  private static RevisionView summary(Snapshot s) {
    return new RevisionView(Ids.str(s.getId()), s.getCreatedAt(), Ids.str(s.getPublishedBy()), s.getNote());
  }
}
