package com.portfolio.storage;

import com.portfolio.config.AppProperties;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/** STORAGE=local: stores files in UPLOAD_DIR; the API serves them at /uploads. Needs a disk that survives restarts. */
@Component
@ConditionalOnProperty(name = "app.storage", havingValue = "local")
public class LocalStorageDriver implements StorageDriver {
  private final Path root;
  private final String publicUrl;

  public LocalStorageDriver(AppProperties props) {
    this.root = Path.of(props.uploadDir()).toAbsolutePath().normalize();
    this.publicUrl = props.publicUrl().replaceAll("/$", "");
  }

  @Override
  public Stored save(byte[] data, String ext) {
    try {
      Files.createDirectories(root);
      String name = UUID.randomUUID() + "." + ext;
      Files.write(root.resolve(name), data);
      return new Stored(publicUrl + "/uploads/" + name, name, "local");
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }

  @Override
  public void remove(String publicId) {
    try {
      // publicId is a generated "<uuid>.<ext>"; getFileName() blocks any path traversal
      Files.deleteIfExists(root.resolve(Path.of(publicId).getFileName().toString()));
    } catch (IOException ignored) {
      // a missing file is not a reason to keep the database row
    }
  }
}
