package com.portfolio.storage;

import com.portfolio.config.AppProperties;
import com.portfolio.repository.MediaRepository;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * On start, with database storage: copies files uploaded earlier to UPLOAD_DIR into the database and
 * points their media rows at /files/. The files on disk are left in place (delete them whenever you like).
 */
@Component
@ConditionalOnProperty(name = "app.storage", havingValue = "database", matchIfMissing = true)
public class LocalFilesImporter implements ApplicationRunner {
  private static final Logger log = LoggerFactory.getLogger(LocalFilesImporter.class);
  private final MediaRepository media;
  private final DatabaseStorageDriver db;
  private final Path root;

  public LocalFilesImporter(MediaRepository media, DatabaseStorageDriver db, AppProperties props) {
    this.media = media;
    this.db = db;
    this.root = Path.of(props.uploadDir()).toAbsolutePath().normalize();
  }

  @Override
  public void run(ApplicationArguments args) {
    int moved = 0;
    for (var m : media.findAll()) {
      if (!"local".equals(m.getProvider())) continue;
      Path file = root.resolve(Path.of(m.getPublicId()).getFileName().toString());
      if (!Files.isRegularFile(file)) {
        log.warn("media {}: file {} not found in {}, left as it was", m.getId(), m.getPublicId(), root);
        continue;
      }
      try {
        db.store(m.getPublicId(), Files.readAllBytes(file));
      } catch (IOException e) {
        log.warn("media {}: could not read {}: {}", m.getId(), file, e.getMessage());
        continue;
      }
      m.setProvider(DatabaseStorageDriver.PROVIDER);
      m.setUrl(db.url(m.getPublicId()));
      media.save(m);
      moved++;
    }
    if (moved > 0) log.info("copied {} uploaded file(s) from {} into the database; publish to use the new links", moved, root);
  }
}
