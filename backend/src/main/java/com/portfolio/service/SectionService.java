package com.portfolio.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.portfolio.dto.Dtos.SectionPatch;
import com.portfolio.exception.ApiException;
import com.portfolio.model.Section;
import com.portfolio.repository.SectionRepository;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class SectionService {
  private final SectionRepository repo;
  private final SectionContentRules rules;
  private final MediaService media;

  public SectionService(SectionRepository repo, SectionContentRules rules, MediaService media) {
    this.repo = repo;
    this.rules = rules;
    this.media = media;
  }

  @Transactional(readOnly = true)
  public List<Section> list() {
    return repo.findAllByOrderBySortOrderAscIdAsc();
  }

  /** Partial update. New content is merged over the old, then checked against that section's rules. */
  public Section patch(String key, SectionPatch p) {
    if (!SectionContentRules.SECTION_KEYS.contains(key)) throw ApiException.badRequest("Unknown section \"" + key + "\"");
    Section s = repo.findByKey(key).orElseThrow(() -> ApiException.notFound("Section \"" + key + "\" not found"));

    if (p.enabled() != null) s.setEnabled(p.enabled());
    if (p.navLabel() != null) s.setNavLabel(p.navLabel().trim());
    if (p.label() != null) s.setLabel(p.label().trim());
    if (p.title() != null) s.setTitle(p.title().trim());

    if (p.content() != null) {
      Map<String, Object> merged = new LinkedHashMap<>(s.getContent());
      merged.putAll(p.content());
      s.setContent(rules.validate(key, merged, false));
    }
    if (p.images() != null) {
      JsonNode img = p.images();
      if (img.has("portrait")) s.getImages().setPortrait(mediaId(img.get("portrait"), "images.portrait"));
      if (img.has("banner")) s.getImages().setBanner(mediaId(img.get("banner"), "images.banner"));
    }
    return repo.save(s);
  }

  private Long mediaId(JsonNode node, String field) {
    if (node == null || node.isNull()) return null;
    try {
      Long id = Long.valueOf(node.asText());
      media.requireExists(id, field);
      return id;
    } catch (NumberFormatException e) {
      throw ApiException.badRequest("Invalid image id");
    }
  }

  public List<Section> reorder(List<String> keys) {
    List<Section> all = repo.findAllByOrderBySortOrderAscIdAsc();
    if (new HashSet<>(keys).size() != keys.size() || keys.size() != all.size() || !all.stream().allMatch(s -> keys.contains(s.getKey()))) {
      throw ApiException.badRequest("Send every section key exactly once");
    }
    for (Section s : all) s.setSortOrder(keys.indexOf(s.getKey()));
    repo.saveAll(all);
    return list();
  }
}
