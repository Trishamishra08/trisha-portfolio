package com.portfolio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import jakarta.servlet.http.Cookie;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

/** The same app, but on a real PostgreSQL: proves the Flyway migration, the entity mappings and the FK rules. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PostgresIntegrationTests {
  static EmbeddedPostgres pg;

  @DynamicPropertySource
  static void database(DynamicPropertyRegistry r) throws IOException {
    pg = EmbeddedPostgres.builder().start();
    r.add("spring.datasource.url", () -> pg.getJdbcUrl("postgres", "postgres"));
    r.add("spring.datasource.username", () -> "postgres");
    r.add("spring.datasource.password", () -> "postgres");
  }

  @AfterAll
  static void stop() throws IOException {
    if (pg != null) pg.close();
  }

  @Autowired MockMvc mvc;
  @Autowired ObjectMapper json;

  private JsonNode body(MvcResult r) throws Exception {
    return json.readTree(r.getResponse().getContentAsString());
  }

  @Test
  void endToEndOnPostgres() throws Exception {
    // seeded on first start
    JsonNode site = body(mvc.perform(get("/api/v1/site")).andReturn());
    assertThat(site.get("projects")).hasSize(3);
    assertThat(site.at("/settings/firstName").asText()).isEqualTo("Trisha");

    // sign in
    MvcResult login = mvc.perform(post("/api/v1/auth/login").header("Origin", "http://localhost:5174").contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"admin@example.com\",\"password\":\"correct horse battery staple\"}")).andReturn();
    assertThat(login.getResponse().getStatus()).isEqualTo(200);
    List<Cookie> cookies = new ArrayList<>();
    for (String h : login.getResponse().getHeaders("Set-Cookie")) {
      String[] kv = h.split(";")[0].split("=", 2);
      cookies.add(new Cookie(kv[0], kv[1]));
    }
    Cookie[] session = cookies.toArray(new Cookie[0]);

    // create a project (JSON array columns, identity ids, unique slug)
    String project = "{\"slug\":\"pg-shop\",\"name\":\"PG Shop\",\"stack\":[\"Java\",\"SQL\"],\"highlights\":[\"fast\"],\"accent\":\"ink\",\"mockup\":\"image\"}";
    MvcResult created = mvc.perform(post("/api/v1/admin/projects").cookie(session).header("Origin", "http://localhost:5174").contentType(MediaType.APPLICATION_JSON).content(project)).andReturn();
    assertThat(created.getResponse().getStatus()).isEqualTo(201);
    String projectId = body(created).at("/data/id").asText();
    assertThat(mvc.perform(post("/api/v1/admin/projects").cookie(session).header("Origin", "http://localhost:5174").contentType(MediaType.APPLICATION_JSON).content(project)).andReturn().getResponse().getStatus()).as("unique slug").isEqualTo(409);

    // upload an image and use it as the project's cover
    BufferedImage img = new BufferedImage(40, 30, BufferedImage.TYPE_INT_RGB);
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    ImageIO.write(img, "png", out);
    JsonNode media = body(mvc.perform(multipart("/api/v1/admin/media").file(new MockMultipartFile("file", "c.png", "image/png", out.toByteArray())).param("alt", "cover").cookie(session).header("Origin", "http://localhost:5174")).andReturn()).get("data");
    String mediaId = media.get("id").asText();

    // its bytes come back out of the database, whole and in parts
    String path = java.net.URI.create(media.get("url").asText()).getPath();
    MvcResult served = mvc.perform(get(path)).andReturn();
    assertThat(path).startsWith("/files/");
    assertThat(served.getResponse().getContentType()).isEqualTo("image/png");
    assertThat(ImageIO.read(new java.io.ByteArrayInputStream(served.getResponse().getContentAsByteArray())).getWidth()).isEqualTo(40);
    assertThat(mvc.perform(get(path).header("Range", "bytes=0-9")).andReturn().getResponse().getStatus()).isEqualTo(206);

    // and so does a clip near the 25 MB limit
    byte[] clip = new byte[24 * 1024 * 1024];
    new java.util.Random(7).nextBytes(clip);
    System.arraycopy(new byte[] {0, 0, 0, 24, 'f', 't', 'y', 'p'}, 0, clip, 0, 8);
    JsonNode video = body(mvc.perform(multipart("/api/v1/admin/media").file(new MockMultipartFile("file", "c.mp4", "video/mp4", clip)).cookie(session).header("Origin", "http://localhost:5174")).andReturn()).get("data");
    byte[] back = mvc.perform(get(java.net.URI.create(video.get("url").asText()).getPath())).andReturn().getResponse().getContentAsByteArray();
    assertThat(java.util.Arrays.equals(back, clip)).isTrue();
    assertThat(mvc.perform(patch("/api/v1/admin/projects/" + projectId).cookie(session).header("Origin", "http://localhost:5174").contentType(MediaType.APPLICATION_JSON).content("{\"cover\":\"" + mediaId + "\",\"published\":true}")).andReturn().getResponse().getStatus()).isEqualTo(200);

    // the file is protected while in use (service check + the database's FK)
    MvcResult blocked = mvc.perform(delete("/api/v1/admin/media/" + mediaId).cookie(session).header("Origin", "http://localhost:5174")).andReturn();
    assertThat(blocked.getResponse().getStatus()).isEqualTo(409);
    assertThat(body(blocked).at("/details/usedBy/0").asText()).isEqualTo("project:pg-shop");

    // publish and read back
    assertThat(mvc.perform(post("/api/v1/admin/publish").cookie(session).header("Origin", "http://localhost:5174").contentType(MediaType.APPLICATION_JSON).content("{\"note\":\"pg\"}")).andReturn().getResponse().getStatus()).isEqualTo(201);
    JsonNode live = body(mvc.perform(get("/api/v1/site")).andReturn());
    JsonNode published = null;
    for (JsonNode p : live.get("projects")) if (p.get("slug").asText().equals("pg-shop")) published = p;
    assertThat(published).isNotNull();
    assertThat(published.at("/cover/alt").asText()).isEqualTo("cover");
    assertThat(published.get("stack").get(1).asText()).isEqualTo("SQL");

    // clean up: project first, then the file can go
    assertThat(mvc.perform(delete("/api/v1/admin/projects/" + projectId).cookie(session).header("Origin", "http://localhost:5174")).andReturn().getResponse().getStatus()).isEqualTo(200);
    assertThat(mvc.perform(delete("/api/v1/admin/media/" + mediaId).cookie(session).header("Origin", "http://localhost:5174")).andReturn().getResponse().getStatus()).isEqualTo(200);
  }
}
