package com.portfolio.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.portfolio.config.AppProperties;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/** Fire-and-forget outbound calls. A failure is logged and never reaches the visitor or blocks a publish. */
@Service
public class NotifyService {
  private static final Logger log = LoggerFactory.getLogger(NotifyService.class);

  private final AppProperties props;
  private final ObjectMapper mapper;
  private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

  public NotifyService(AppProperties props, ObjectMapper mapper) {
    this.props = props;
    this.mapper = mapper;
  }

  /** Ask Vercel to rebuild the public site so the new content is baked in. */
  public void triggerDeploy() {
    String hook = props.vercelDeployHook();
    if (hook == null || hook.isBlank()) return;
    send(HttpRequest.newBuilder(URI.create(hook)).timeout(Duration.ofSeconds(10)).POST(HttpRequest.BodyPublishers.noBody()).build(), "deploy hook");
  }

  /** Optional email alert through Resend. */
  public void newMessage(String name, String email, String message) {
    var mail = props.mail();
    if (mail == null || blank(mail.resendApiKey()) || blank(mail.notifyEmail())) return;
    try {
      Map<String, Object> body = new LinkedHashMap<>();
      body.put("from", mail.from());
      body.put("to", mail.notifyEmail());
      body.put("reply_to", email);
      body.put("subject", "Portfolio message from " + name);
      body.put("text", message + "\n\n— " + name + " <" + email + ">");
      HttpRequest req = HttpRequest.newBuilder(URI.create("https://api.resend.com/emails"))
          .timeout(Duration.ofSeconds(10))
          .header("Authorization", "Bearer " + mail.resendApiKey())
          .header("Content-Type", "application/json")
          .POST(HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(body)))
          .build();
      send(req, "message notification");
    } catch (Exception e) {
      log.warn("message notification failed: {}", e.toString());
    }
  }

  private void send(HttpRequest req, String what) {
    http.sendAsync(req, HttpResponse.BodyHandlers.discarding())
        .thenAccept(r -> log.info("{} answered {}", what, r.statusCode()))
        .exceptionally(e -> {
          log.warn("{} failed: {}", what, e.toString());
          return null;
        });
  }

  private static boolean blank(String s) {
    return s == null || s.isBlank();
  }
}
