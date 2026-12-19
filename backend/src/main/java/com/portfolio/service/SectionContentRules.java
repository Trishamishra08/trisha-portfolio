package com.portfolio.service;

import com.portfolio.exception.ApiException;
import com.portfolio.exception.ApiException.FieldIssue;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

/**
 * The copy each section may contain: exact field names with maximum lengths (an unknown field is an
 * error, so typos can't silently vanish). These mirror the admin form's rules.
 */
@Component
public class SectionContentRules {
  public static final List<String> SECTION_KEYS = List.of("intro", "hero", "about", "services", "work", "projectIndex", "skills", "process", "experience", "contact");

  private record Text(int max) {}

  /** A button or form label added after launch: when a stored section lacks it, the default is used. */
  private record Label(int max, String fallback) {}

  private record Paragraphs(int count, int max) {}

  private static Map<String, Object> rules(Object... kv) {
    Map<String, Object> m = new LinkedHashMap<>();
    for (int i = 0; i < kv.length; i += 2) m.put((String) kv[i], kv[i + 1]);
    return Map.copyOf(m);
  }

  private static final Map<String, Map<String, Object>> RULES = Map.of(
      "intro", Map.of("word", new Text(14), "leftCaption", new Text(60), "rightCaption", new Text(80), "presentedBy", new Text(40), "skipLabel", new Text(40)),
      "hero", rules("greeting", new Label(40, "Hello, I’m"), "tagline", new Text(400), "ctaPrimary", new Text(40), "ctaSecondary", new Text(40)),
      "about", Map.of("statement", new Text(300), "greeting", new Text(200), "paragraphs", new Paragraphs(6, 800)),
      "services", Map.of(), "work", rules("visitLabel", new Label(40, "Visit live site")), "projectIndex", Map.of(), "skills", Map.of(), "process", Map.of(), "experience", Map.of(),
      "contact", rules("headingTop", new Text(40), "headingBottom", new Text(40), "blurb", new Text(300), "successText", new Text(160), "errorText", new Text(200),
          "navCta", new Label(30, "Let’s talk"), "copyLabel", new Label(30, "Copy email"), "copiedLabel", new Label(30, "Copied ✓"), "emailLabel", new Label(30, "Email"), "elsewhereLabel", new Label(30, "Elsewhere"), "formTitle", new Label(80, "Tell me about your next project"), "namePlaceholder", new Label(60, "Your name"), "emailPlaceholder", new Label(60, "Your email"), "messagePlaceholder", new Label(80, "The role or project"), "sendLabel", new Label(30, "Send message →"), "sendingLabel", new Label(30, "Sending…")));

  /** Checks `content` against the section's rules; returns a trimmed copy or throws 400 listing every problem. */
  public Map<String, Object> validate(String key, Map<String, Object> content, boolean requireAll) {
    Map<String, Object> rules = RULES.get(key);
    if (rules == null) throw ApiException.badRequest("Unknown section \"" + key + "\"");
    List<FieldIssue> issues = new ArrayList<>();
    Map<String, Object> out = new LinkedHashMap<>();

    for (String name : content.keySet()) if (!rules.containsKey(name)) issues.add(new FieldIssue(name, "Unknown field"));
    for (var rule : rules.entrySet()) {
      String name = rule.getKey();
      Object value = content.get(name);
      if (value == null) {
        if (rule.getValue() instanceof Label l) out.put(name, l.fallback());
        else if (requireAll) issues.add(new FieldIssue(name, "Required"));
        continue;
      }
      if (rule.getValue() instanceof Label l) {
        if (!(value instanceof String s)) issues.add(new FieldIssue(name, "Must be text"));
        else if (s.trim().length() > l.max()) issues.add(new FieldIssue(name, "Must be at most " + l.max() + " characters"));
        else out.put(name, s.trim().isEmpty() ? l.fallback() : s.trim());
      } else if (rule.getValue() instanceof Text t) {
        if (!(value instanceof String s)) issues.add(new FieldIssue(name, "Must be text"));
        else if (s.trim().length() > t.max()) issues.add(new FieldIssue(name, "Must be at most " + t.max() + " characters"));
        else out.put(name, s.trim());
      } else if (rule.getValue() instanceof Paragraphs p) {
        if (!(value instanceof List<?> list)) issues.add(new FieldIssue(name, "Must be a list"));
        else if (list.size() > p.count()) issues.add(new FieldIssue(name, "At most " + p.count() + " paragraphs"));
        else {
          List<String> items = new ArrayList<>();
          for (int i = 0; i < list.size(); i++) {
            if (!(list.get(i) instanceof String s)) issues.add(new FieldIssue(name + "." + i, "Must be text"));
            else if (s.trim().length() > p.max()) issues.add(new FieldIssue(name + "." + i, "Must be at most " + p.max() + " characters"));
            else items.add(s.trim());
          }
          out.put(name, items);
        }
      }
    }
    if (!issues.isEmpty()) throw ApiException.invalid("Invalid content for \"" + key + "\"", issues);
    return out;
  }
}
