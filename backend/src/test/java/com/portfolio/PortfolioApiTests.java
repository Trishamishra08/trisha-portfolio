package com.portfolio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.portfolio.config.AppProperties;
import com.portfolio.model.Media;
import com.portfolio.repository.MediaFileRepository;
import com.portfolio.repository.MediaRepository;
import com.portfolio.service.AuthService;
import com.portfolio.storage.LocalFilesImporter;
import jakarta.servlet.http.Cookie;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Random;
import java.util.UUID;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/** End-to-end API tests over real HTTP semantics (security chain, validation, JSON) against an in-memory H2 database. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class PortfolioApiTests {
  static final String ORIGIN = "http://localhost:5174";
  static final String EMAIL = "admin@example.com";
  static final String PASSWORD = "correct horse battery staple";

  @Autowired MockMvc mvc;
  @Autowired ObjectMapper json;
  @Autowired AuthService auth;
  @Autowired AppProperties props;
  @Autowired MediaRepository media;
  @Autowired MediaFileRepository files;
  @Autowired LocalFilesImporter importer;

  private Cookie[] session;

  /** Signs in once and reuses the cookies. */
  private Cookie[] session() throws Exception {
    if (session == null) {
      MvcResult res = mvc.perform(post("/api/v1/auth/login").header("Origin", ORIGIN).contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"" + EMAIL + "\",\"password\":\"" + PASSWORD + "\"}")).andReturn();
      assertThat(res.getResponse().getStatus()).isEqualTo(200);
      List<Cookie> cookies = new ArrayList<>();
      for (String h : res.getResponse().getHeaders("Set-Cookie")) {
        String[] kv = h.split(";")[0].split("=", 2);
        cookies.add(new Cookie(kv[0], kv[1]));
      }
      session = cookies.toArray(new Cookie[0]);
    }
    return session;
  }

  private MockHttpServletRequestBuilder admin(MockHttpServletRequestBuilder b) throws Exception {
    return b.cookie(session()).header("Origin", ORIGIN).contentType(MediaType.APPLICATION_JSON);
  }

  private MvcResult call(MockHttpServletRequestBuilder b) throws Exception {
    return mvc.perform(b).andReturn();
  }

  private JsonNode body(MvcResult r) throws Exception {
    String s = r.getResponse().getContentAsString();
    return s.isBlank() ? json.createObjectNode() : json.readTree(s);
  }

  private int status(MvcResult r) {
    return r.getResponse().getStatus();
  }

  private JsonNode section(JsonNode site, String key) {
    for (JsonNode s : site.get("sections")) if (s.get("key").asText().equals(key)) return s;
    return null;
  }

  /* ───────── public API ───────── */

  @Test @Order(1)
  void siteReturnsSeededContentWithVersionAndCacheHeaders() throws Exception {
    MvcResult r = call(get("/api/v1/site"));
    JsonNode site = body(r);
    assertThat(status(r)).isEqualTo(200);
    assertThat(site.at("/settings/firstName").asText()).isEqualTo("Trisha");
    assertThat(site.get("sections")).hasSize(10);
    assertThat(site.get("projects")).hasSize(3);
    assertThat(site.get("version").asText()).matches("\\d+");
    assertThat(r.getResponse().getHeader("ETag")).isNotBlank();
    assertThat(r.getResponse().getHeader("Cache-Control")).contains("s-maxage");
    assertThat(site.at("/projects/0/order").isMissingNode()).as("internal fields stay private").isTrue();
    assertThat(site.at("/projects/0/id").isMissingNode()).isTrue();
  }

  @Test @Order(2)
  void siteAnswers304WhenTheEtagMatches() throws Exception {
    String etag = call(get("/api/v1/site")).getResponse().getHeader("ETag");
    assertThat(status(call(get("/api/v1/site").header("If-None-Match", etag)))).isEqualTo(304);
  }

  @Test @Order(3)
  void contactFormValidatesStoresAndSilentlyDropsHoneypotHits() throws Exception {
    MvcResult bad = call(post("/api/v1/messages").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"\",\"email\":\"nope\",\"message\":\"\"}"));
    assertThat(status(bad)).isEqualTo(400);
    assertThat(body(bad).get("success").asBoolean()).isFalse();

    MvcResult good = call(post("/api/v1/messages").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Ada\",\"email\":\"ada@example.com\",\"message\":\"Hello!\"}"));
    assertThat(status(good)).isEqualTo(201);
    MvcResult bot = call(post("/api/v1/messages").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Bot\",\"email\":\"bot@example.com\",\"message\":\"spam\",\"website\":\"http://spam\"}"));
    assertThat(status(bot)).isEqualTo(201);

    JsonNode inbox = body(call(admin(get("/api/v1/admin/messages")))).get("data");
    assertThat(inbox).hasSize(1);
    assertThat(inbox.get(0).get("name").asText()).isEqualTo("Ada");
    assertThat(inbox.get(0).get("status").asText()).isEqualTo("new");
    assertThat(inbox.get(0).has("ipHash")).as("the IP hash never leaves the API").isFalse();

    JsonNode read = body(call(admin(patch("/api/v1/admin/messages/" + inbox.get(0).get("id").asText()).content("{\"status\":\"read\"}")))).get("data");
    assertThat(read.get("status").asText()).isEqualTo("read");
    assertThat(status(call(admin(patch("/api/v1/admin/messages/" + inbox.get(0).get("id").asText()).content("{\"status\":\"bogus\"}"))))).isEqualTo(400);
  }

  @Test @Order(4)
  void unknownRoutesReturnJson404() throws Exception {
    MvcResult r = call(get("/api/v1/nope"));
    assertThat(status(r)).isEqualTo(404);
    assertThat(body(r).get("success").asBoolean()).isFalse();
  }

  @Test @Order(5)
  void healthReportsTheDatabase() throws Exception {
    JsonNode h = body(call(get("/health")));
    assertThat(h.get("ok").asBoolean()).isTrue();
    assertThat(h.get("db").asText()).isEqualTo("up");
  }

  /* ───────── auth ───────── */

  @Test @Order(10)
  void adminRoutesNeedASession() throws Exception {
    assertThat(status(call(get("/api/v1/admin/settings")))).isEqualTo(401);
    assertThat(status(call(get("/api/v1/auth/me")))).isEqualTo(401);
  }

  @Test @Order(11)
  void wrongPasswordIsRejectedWithoutSayingWhichPartWasWrong() throws Exception {
    MvcResult r = call(post("/api/v1/auth/login").header("Origin", ORIGIN).contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"" + EMAIL + "\",\"password\":\"wrong password!!\"}"));
    assertThat(status(r)).isEqualTo(401);
    assertThat(body(r).get("message").asText()).isEqualTo("Invalid email or password");
    MvcResult unknown = call(post("/api/v1/auth/login").header("Origin", ORIGIN).contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"nobody@example.com\",\"password\":\"wrong password!!\"}"));
    assertThat(body(unknown).get("message").asText()).isEqualTo("Invalid email or password");
  }

  @Test @Order(12)
  void writesFromAnOriginOutsideTheAllowlistAreRefused() throws Exception {
    MvcResult r = call(post("/api/v1/auth/login").header("Origin", "https://evil.example").contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"" + EMAIL + "\",\"password\":\"" + PASSWORD + "\"}"));
    assertThat(status(r)).isEqualTo(403);
  }

  @Test @Order(13)
  void loginSetsHttpOnlyStrictCookiesAndMeWorksAndTheHashNeverLeaks() throws Exception {
    MvcResult r = call(post("/api/v1/auth/login").header("Origin", ORIGIN).contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"" + EMAIL + "\",\"password\":\"" + PASSWORD + "\"}"));
    String cookies = String.join("\n", r.getResponse().getHeaders("Set-Cookie"));
    assertThat(cookies).containsPattern("pf_access=.*HttpOnly").contains("SameSite=Strict").contains("pf_refresh=").contains("Path=/api/v1/auth");
    assertThat(body(r).get("data").has("passwordHash")).isFalse();
    JsonNode me = body(call(admin(get("/api/v1/auth/me")))).get("data");
    assertThat(me.get("email").asText()).isEqualTo(EMAIL);
  }

  @Test @Order(14)
  void refreshIssuesNewCookiesAndLogoutRevokesTheRefreshToken() throws Exception {
    MvcResult login = call(post("/api/v1/auth/login").header("Origin", ORIGIN).contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"" + EMAIL + "\",\"password\":\"" + PASSWORD + "\"}"));
    Cookie access = null;
    Cookie refresh = null;
    for (String h : login.getResponse().getHeaders("Set-Cookie")) {
      String[] kv = h.split(";")[0].split("=", 2);
      if (kv[0].equals("pf_access")) access = new Cookie(kv[0], kv[1]);
      if (kv[0].equals("pf_refresh")) refresh = new Cookie(kv[0], kv[1]);
    }
    assertThat(status(call(post("/api/v1/auth/refresh").header("Origin", ORIGIN).cookie(refresh)))).isEqualTo(200);
    assertThat(status(call(post("/api/v1/auth/logout").header("Origin", ORIGIN).cookie(access)))).isEqualTo(200);
    assertThat(status(call(post("/api/v1/auth/refresh").header("Origin", ORIGIN).cookie(refresh))))
        .as("the old refresh token no longer works after logout").isEqualTo(401);
  }

  @Test @Order(15)
  void tooManyFailedLoginsLockTheAccount() throws Exception {
    auth.createIfMissing("locked@example.com", "another long passphrase");
    String wrong = "{\"email\":\"locked@example.com\",\"password\":\"wrong password!!\"}";
    for (int i = 0; i < 5; i++) assertThat(status(call(post("/api/v1/auth/login").header("Origin", ORIGIN).contentType(MediaType.APPLICATION_JSON).content(wrong)))).isEqualTo(401);
    MvcResult locked = call(post("/api/v1/auth/login").header("Origin", ORIGIN).contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"locked@example.com\",\"password\":\"another long passphrase\"}"));
    assertThat(status(locked)).as("even the right password is refused while locked").isEqualTo(429);
  }

  /* ───────── editing and publishing ───────── */

  @Test @Order(20)
  void editsStayPrivateUntilPublishThenGoLive() throws Exception {
    MvcResult patch = call(admin(patch("/api/v1/admin/sections/about")).content("{\"content\":{\"greeting\":\"Hello from the admin panel\"}}"));
    assertThat(status(patch)).isEqualTo(200);
    JsonNode saved = body(patch).get("data");
    assertThat(saved.at("/content/greeting").asText()).isEqualTo("Hello from the admin panel");
    assertThat(saved.at("/content/statement").asText()).as("other fields are kept (merge)").isNotBlank();

    JsonNode before = body(call(get("/api/v1/site")));
    assertThat(section(before, "about").at("/content/greeting").asText()).isNotEqualTo("Hello from the admin panel");

    JsonNode preview = body(call(admin(get("/api/v1/admin/preview")))).get("data");
    assertThat(section(preview, "about").at("/content/greeting").asText()).isEqualTo("Hello from the admin panel");

    MvcResult pub = call(admin(post("/api/v1/admin/publish")).content("{\"note\":\"test\"}"));
    assertThat(status(pub)).isEqualTo(201);
    JsonNode live = body(call(get("/api/v1/site")));
    assertThat(section(live, "about").at("/content/greeting").asText()).isEqualTo("Hello from the admin panel");
    assertThat(live.get("version").asText()).isEqualTo(body(pub).at("/data/id").asText());
  }

  @Test @Order(21)
  void sectionContentIsValidated() throws Exception {
    assertThat(status(call(admin(patch("/api/v1/admin/sections/about")).content("{\"content\":{\"notAField\":\"x\"}}")))).isEqualTo(400);
    assertThat(status(call(admin(patch("/api/v1/admin/sections/about")).content("{\"content\":{\"greeting\":\"" + "x".repeat(201) + "\"}}")))).isEqualTo(400);
    assertThat(status(call(admin(patch("/api/v1/admin/sections/bogus")).content("{\"enabled\":false}")))).isEqualTo(400);
  }

  @Test @Order(22)
  void hidingAndReorderingSectionsChangesThePublishedSite() throws Exception {
    call(admin(patch("/api/v1/admin/sections/process")).content("{\"enabled\":false}"));
    List<String> keys = new ArrayList<>();
    for (JsonNode s : body(call(admin(get("/api/v1/admin/sections")))).get("data")) keys.add(s.get("key").asText());
    java.util.Collections.reverse(keys);
    MvcResult order = call(admin(put("/api/v1/admin/sections/order")).content(json.writeValueAsString(java.util.Map.of("keys", keys))));
    assertThat(status(order)).isEqualTo(200);
    call(admin(post("/api/v1/admin/publish")));
    JsonNode live = body(call(get("/api/v1/site")));
    List<String> liveKeys = new ArrayList<>();
    for (JsonNode s : live.get("sections")) liveKeys.add(s.get("key").asText());
    assertThat(liveKeys).doesNotContain("process");
    assertThat(liveKeys.get(0)).isEqualTo("contact");
    assertThat(status(call(admin(put("/api/v1/admin/sections/order")).content("{\"keys\":[\"hero\"]}")))).as("every key is required").isEqualTo(400);
  }

  @Test @Order(23)
  void projectCrudReorderAndThePublishedFlag() throws Exception {
    String newProject = "{\"slug\":\"new-shop\",\"name\":\"New Shop\",\"kind\":\"Test\",\"period\":\"2027\",\"commits\":\"1\",\"role\":\"Solo\",\"summary\":\"A test project\",\"stack\":[\"React\"],\"highlights\":[],\"accent\":\"brand\",\"mockup\":\"image\",\"published\":false}";
    MvcResult created = call(admin(post("/api/v1/admin/projects")).content(newProject));
    assertThat(status(created)).isEqualTo(201);
    String id = body(created).at("/data/id").asText();

    assertThat(status(call(admin(post("/api/v1/admin/projects")).content(newProject)))).as("slug must be unique").isEqualTo(409);
    MvcResult invalid = call(admin(post("/api/v1/admin/projects")).content("{\"slug\":\"Bad Slug\",\"name\":\"\",\"stack\":[\"" + "x".repeat(31) + "\"]}"));
    assertThat(status(invalid)).isEqualTo(400);
    List<String> paths = new ArrayList<>();
    for (JsonNode d : body(invalid).get("details")) paths.add(d.get("path").asText());
    assertThat(paths).contains("slug", "name", "stack.0");

    List<String> ids = new ArrayList<>();
    for (JsonNode p : body(call(admin(get("/api/v1/admin/projects")))).get("data")) ids.add(p.get("id").asText());
    ids.remove(id);
    ids.add(0, id);
    JsonNode reordered = body(call(admin(put("/api/v1/admin/projects/order")).content(json.writeValueAsString(java.util.Map.of("ids", ids))))).get("data");
    assertThat(reordered.get(0).get("slug").asText()).isEqualTo("new-shop");

    call(admin(post("/api/v1/admin/publish")));
    JsonNode hidden = body(call(get("/api/v1/site")));
    assertThat(hidden.get("projects").toString()).as("unpublished items stay hidden").doesNotContain("new-shop");

    call(admin(patch("/api/v1/admin/projects/" + id)).content("{\"published\":true}"));
    call(admin(post("/api/v1/admin/publish")));
    JsonNode live = body(call(get("/api/v1/site")));
    assertThat(live.at("/projects/0/slug").asText()).isEqualTo("new-shop");

    assertThat(status(call(admin(delete("/api/v1/admin/projects/" + id))))).isEqualTo(200);
    assertThat(status(call(admin(get("/api/v1/admin/projects/" + id))))).isEqualTo(404);
  }

  @Test @Order(24)
  void everyOtherCollectionWorks() throws Exception {
    String[][] cases = {
      {"services", "{\"title\":\"Design\",\"body\":\"Pixels\",\"tags\":[\"UI\"]}"},
      {"skills", "{\"title\":\"Backend\",\"items\":[\"Java\",\"SQL\"]}"},
      {"steps", "{\"title\":\"Discover\",\"body\":\"Listen\"}"},
      {"timeline", "{\"when\":\"2027\",\"title\":\"Joined\",\"sub\":\"Team\",\"body\":\"Hi\"}"},
      {"stats", "{\"value\":12.5,\"suffix\":\"+\",\"label\":\"Clients\"}"},
    };
    for (String[] c : cases) {
      MvcResult created = call(admin(post("/api/v1/admin/" + c[0])).content(c[1]));
      assertThat(status(created)).as(c[0]).isEqualTo(201);
      String id = body(created).at("/data/id").asText();
      assertThat(status(call(admin(patch("/api/v1/admin/" + c[0] + "/" + id)).content("{\"published\":false}")))).isEqualTo(200);
      assertThat(status(call(admin(delete("/api/v1/admin/" + c[0] + "/" + id))))).isEqualTo(200);
    }
    assertThat(status(call(admin(post("/api/v1/admin/stats")).content("{\"value\":-1,\"label\":\"\"}")))).isEqualTo(400);
  }

  @Test @Order(25)
  void settingsCanBeEditedAndValidated() throws Exception {
    JsonNode current = body(call(admin(get("/api/v1/admin/settings")))).get("data");
    assertThat(current.get("firstName").asText()).isEqualTo("Trisha");
    assertThat(current.get("availability").has("on")).isTrue();
    assertThat(current.has("id")).isFalse();
    MvcResult ok = call(admin(put("/api/v1/admin/settings")).content("{\"role\":\"Edited role\",\"socials\":{\"github\":\"https://github.com/x\"}}"));
    assertThat(status(ok)).isEqualTo(200);
    assertThat(body(ok).at("/data/role").asText()).isEqualTo("Edited role");
    assertThat(body(ok).at("/data/socials/github").asText()).isEqualTo("https://github.com/x");
    assertThat(body(ok).at("/data/socials/email").asText()).as("nested fields not sent are kept").isEqualTo(current.at("/socials/email").asText());
    assertThat(status(call(admin(put("/api/v1/admin/settings")).content("{\"socials\":{\"github\":\"not a url\"}}")))).isEqualTo(400);
    assertThat(status(call(admin(put("/api/v1/admin/settings")).content("{\"resume\":\"999999\"}")))).as("unknown image").isEqualTo(400);
  }

  @Test @Order(26)
  void revisionsCanBeListedAndRestored() throws Exception {
    JsonNode revs = body(call(admin(get("/api/v1/admin/revisions")))).get("data");
    assertThat(revs.size()).isGreaterThanOrEqualTo(3);
    String oldest = revs.get(revs.size() - 1).get("id").asText();
    MvcResult restored = call(admin(post("/api/v1/admin/revisions/" + oldest + "/restore")));
    assertThat(status(restored)).isEqualTo(201);
    assertThat(body(call(get("/api/v1/site"))).get("sections")).as("back to the seeded layout").hasSize(10);
  }

  /* ───────── media ───────── */

  private byte[] png(int w, int h) throws Exception {
    BufferedImage img = new BufferedImage(w, h, BufferedImage.TYPE_INT_RGB);
    var g = img.createGraphics();
    g.setColor(new java.awt.Color(0x27, 0x48, 0xF0));
    g.fillRect(0, 0, w, h);
    g.dispose();
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    ImageIO.write(img, "png", out);
    return out.toByteArray();
  }

  @Test @Order(30)
  void uploadsAnImageCapsItUsesItAsAPortraitAndProtectsItFromDeletion() throws Exception {
    MockMultipartFile file = new MockMultipartFile("file", "me.png", "image/png", png(3000, 2000));
    MvcResult up = call(multipart("/api/v1/admin/media").file(file).param("alt", "Portrait of Trisha").cookie(session()).header("Origin", ORIGIN));
    assertThat(status(up)).isEqualTo(201);
    JsonNode m = body(up).get("data");
    assertThat(m.get("width").asInt()).as("capped at 2400px").isEqualTo(2400);
    assertThat(m.get("height").asInt()).isEqualTo(1600);
    assertThat(m.get("lqip").asText()).startsWith("data:image/");
    String mediaId = m.get("id").asText();

    String path = java.net.URI.create(m.get("url").asText()).getPath();
    MvcResult served = call(get(path));
    assertThat(status(served)).isEqualTo(200);
    assertThat(served.getResponse().getContentType()).isEqualTo("image/png");
    assertThat(served.getResponse().getHeader("Cross-Origin-Resource-Policy")).isEqualTo("cross-origin");

    assertThat(status(call(admin(patch("/api/v1/admin/sections/about")).content("{\"images\":{\"portrait\":\"" + mediaId + "\"}}")))).isEqualTo(200);
    call(admin(post("/api/v1/admin/publish")));
    JsonNode about = section(body(call(get("/api/v1/site"))), "about");
    assertThat(about.at("/images/portrait/alt").asText()).isEqualTo("Portrait of Trisha");
    assertThat(about.at("/images/portrait/width").asInt()).isEqualTo(2400);
    assertThat(about.at("/images/banner").isNull()).isTrue();

    MvcResult blocked = call(admin(delete("/api/v1/admin/media/" + mediaId)));
    assertThat(status(blocked)).isEqualTo(409);
    assertThat(body(blocked).at("/details/usedBy/0").asText()).isEqualTo("section:about");
    assertThat(body(call(admin(get("/api/v1/admin/media/" + mediaId + "/usage")))).at("/data/usedBy/0").asText()).isEqualTo("section:about");

    // free it, then it can go
    call(admin(patch("/api/v1/admin/sections/about")).content("{\"images\":{\"portrait\":null}}"));
    assertThat(status(call(admin(delete("/api/v1/admin/media/" + mediaId))))).isEqualTo(200);
    assertThat(status(call(get(path)))).as("the file is gone from storage").isEqualTo(404);
  }

  @Test @Order(31)
  void smallImagesAreNotUpscaledAndAltTextCanBeEdited() throws Exception {
    MockMultipartFile file = new MockMultipartFile("file", "small.png", "image/png", png(200, 100));
    JsonNode m = body(call(multipart("/api/v1/admin/media").file(file).cookie(session()).header("Origin", ORIGIN))).get("data");
    assertThat(m.get("width").asInt()).isEqualTo(200);
    JsonNode edited = body(call(admin(patch("/api/v1/admin/media/" + m.get("id").asText())).content("{\"alt\":\"A small square\"}"))).get("data");
    assertThat(edited.get("alt").asText()).isEqualTo("A small square");
    call(admin(delete("/api/v1/admin/media/" + m.get("id").asText())));
  }

  @Test @Order(32)
  void rejectsFilesWhoseBytesAreNotAnAllowedTypeWhateverTheirName() throws Exception {
    byte[] svg = "<svg xmlns=\"http://www.w3.org/2000/svg\"><script>alert(1)</script></svg>".getBytes();
    MvcResult res = call(multipart("/api/v1/admin/media").file(new MockMultipartFile("file", "innocent.png", "image/png", svg)).cookie(session()).header("Origin", ORIGIN));
    assertThat(status(res)).isEqualTo(400);
    assertThat(status(call(multipart("/api/v1/admin/media").cookie(session()).header("Origin", ORIGIN)))).as("no file attached").isEqualTo(400);
  }

  @Test @Order(33)
  void pdfsAreAcceptedAsIs() throws Exception {
    byte[] pdf = "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF".getBytes();
    JsonNode m = body(call(multipart("/api/v1/admin/media").file(new MockMultipartFile("file", "cv.pdf", "application/pdf", pdf)).cookie(session()).header("Origin", ORIGIN))).get("data");
    assertThat(m.get("format").asText()).isEqualTo("pdf");
    assertThat(m.get("width").asInt()).isZero();
    call(admin(delete("/api/v1/admin/media/" + m.get("id").asText())));
  }

  /* ───────── files kept in the database ───────── */

  @Test @Order(34)
  void aClipNearTheSizeLimitIsKeptInTheDatabaseAndServedWholeOrInParts() throws Exception {
    byte[] clip = new byte[24 * 1024 * 1024];
    new Random(7).nextBytes(clip);
    System.arraycopy(new byte[] {0, 0, 0, 24, 'f', 't', 'y', 'p'}, 0, clip, 0, 8);
    MvcResult up = call(multipart("/api/v1/admin/media").file(new MockMultipartFile("file", "clip.mp4", "video/mp4", clip)).cookie(session()).header("Origin", ORIGIN));
    assertThat(status(up)).isEqualTo(201);
    JsonNode m = body(up).get("data");
    String path = java.net.URI.create(m.get("url").asText()).getPath();
    assertThat(path).startsWith("/files/");
    String name = path.substring("/files/".length());
    assertThat(files.existsById(name)).isTrue();
    assertThat(Files.exists(Path.of(props.uploadDir(), name))).as("nothing is written to disk").isFalse();

    MvcResult whole = call(get(path));
    assertThat(status(whole)).isEqualTo(200);
    assertThat(whole.getResponse().getContentType()).isEqualTo("video/mp4");
    assertThat(whole.getResponse().getHeader("Cache-Control")).contains("max-age=31536000", "immutable");
    assertThat(Arrays.equals(whole.getResponse().getContentAsByteArray(), clip)).as("same bytes back").isTrue();

    MvcResult part = call(get(path).header("Range", "bytes=1000-1999"));
    assertThat(status(part)).isEqualTo(206);
    assertThat(part.getResponse().getHeader("Content-Range")).isEqualTo("bytes 1000-1999/" + clip.length);
    assertThat(part.getResponse().getContentAsByteArray()).isEqualTo(Arrays.copyOfRange(clip, 1000, 2000));

    assertThat(status(call(admin(delete("/api/v1/admin/media/" + m.get("id").asText()))))).isEqualTo(200);
    assertThat(files.existsById(name)).isFalse();
    assertThat(status(call(get(path)))).isEqualTo(404);
  }

  private Media localRow(String name) {
    Media m = new Media();
    m.setUrl("http://api.test/uploads/" + name);
    m.setPublicId(name);
    m.setProvider("local");
    m.setMime("image/png");
    m.setFormat("png");
    return media.save(m);
  }

  @Test @Order(35)
  void filesUploadedToDiskEarlierAreCopiedIntoTheDatabaseOnStart() throws Exception {
    byte[] image = png(20, 10);
    String name = UUID.randomUUID() + ".png";
    Path dir = Files.createDirectories(Path.of(props.uploadDir()));
    Path file = Files.write(dir.resolve(name), image);
    Media present = localRow(name);
    Media lost = localRow(UUID.randomUUID() + ".png");
    try {
      importer.run(null);
      importer.run(null); // a second start changes nothing

      Media moved = media.findById(present.getId()).orElseThrow();
      assertThat(moved.getProvider()).isEqualTo("database");
      assertThat(moved.getUrl()).isEqualTo("http://api.test/files/" + name);
      MvcResult served = call(get("/files/" + name));
      assertThat(served.getResponse().getContentType()).isEqualTo("image/png");
      assertThat(served.getResponse().getContentAsByteArray()).isEqualTo(image);
      assertThat(Files.exists(file)).as("the original stays on disk").isTrue();
      assertThat(media.findById(lost.getId()).orElseThrow().getProvider()).as("a row whose file is missing is left alone").isEqualTo("local");
    } finally {
      files.deleteById(name);
      media.deleteAllById(List.of(present.getId(), lost.getId()));
      Files.deleteIfExists(file);
    }
  }
}
