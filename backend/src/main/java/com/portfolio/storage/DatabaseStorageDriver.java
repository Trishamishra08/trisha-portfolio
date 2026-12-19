package com.portfolio.storage;

import com.portfolio.config.AppProperties;
import com.portfolio.model.MediaFile;
import com.portfolio.repository.MediaFileRepository;
import java.util.UUID;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * Keeps uploaded files in the database (table media_files); the API serves them at /files/{name}.
 * Nothing lives on the server's disk, so files survive restarts and redeploys on hosts whose disk is
 * temporary (e.g. Render's free plan). The default; set STORAGE=local to use UPLOAD_DIR instead.
 */
@Component
@ConditionalOnProperty(name = "app.storage", havingValue = "database", matchIfMissing = true)
public class DatabaseStorageDriver implements StorageDriver {
  public static final String PROVIDER = "database";
  private final MediaFileRepository files;
  private final String publicUrl;

  public DatabaseStorageDriver(MediaFileRepository files, AppProperties props) {
    this.files = files;
    this.publicUrl = props.publicUrl().replaceAll("/$", "");
  }

  @Override
  public Stored save(byte[] data, String ext) {
    String name = UUID.randomUUID() + "." + ext;
    store(name, data);
    return new Stored(url(name), name, PROVIDER);
  }

  /** Saves bytes under a given name (used when importing files that were on disk). */
  public void store(String name, byte[] data) {
    MediaFile f = new MediaFile();
    f.setName(name);
    f.setMime(mimeOf(name));
    f.setData(data);
    files.save(f);
  }

  public String url(String name) {
    return publicUrl + "/files/" + name;
  }

  @Override
  public void remove(String publicId) {
    files.deleteById(publicId);
  }

  public static String mimeOf(String name) {
    String ext = name.substring(name.lastIndexOf('.') + 1).toLowerCase();
    return switch (ext) {
      case "jpg", "jpeg" -> "image/jpeg";
      case "png" -> "image/png";
      case "webp" -> "image/webp";
      case "pdf" -> "application/pdf";
      case "mp4" -> "video/mp4";
      case "webm" -> "video/webm";
      default -> "application/octet-stream";
    };
  }
}
