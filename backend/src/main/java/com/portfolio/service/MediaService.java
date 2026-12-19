package com.portfolio.service;

import com.portfolio.exception.ApiException;
import com.portfolio.model.Media;
import com.portfolio.model.Section;
import com.portfolio.repository.MediaRepository;
import com.portfolio.repository.ProjectRepository;
import com.portfolio.repository.SectionRepository;
import com.portfolio.repository.SettingsRepository;
import com.portfolio.storage.StorageDriver;
import com.portfolio.util.Ids;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Iterator;
import java.util.List;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import net.coobird.thumbnailator.Thumbnails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@Transactional
public class MediaService {
  private static final int MAX_EDGE = 2400;
  private static final long MAX_PIXELS = 40_000_000L;
  private static final long MAX_FILE = 5L * 1024 * 1024; // images and PDFs
  private static final long MAX_VIDEO = 25L * 1024 * 1024;

  private final MediaRepository media;
  private final SettingsRepository settings;
  private final SectionRepository sections;
  private final ProjectRepository projects;
  private final StorageDriver storage;

  public MediaService(MediaRepository media, SettingsRepository settings, SectionRepository sections, ProjectRepository projects, StorageDriver storage) {
    this.media = media;
    this.settings = settings;
    this.sections = sections;
    this.projects = projects;
    this.storage = storage;
  }

  /** File kinds we accept, recognised from the file's real bytes: never its name or the browser's claim. SVG is excluded: it can carry script. */
  private enum Kind { JPEG, PNG, WEBP, PDF, MP4, WEBM }

  private static Kind detect(byte[] b) {
    if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) return Kind.JPEG;
    if (b.length >= 8 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G' && b[4] == 0x0D && b[5] == 0x0A && b[6] == 0x1A && b[7] == 0x0A) return Kind.PNG;
    if (b.length >= 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F' && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') return Kind.WEBP;
    if (b.length >= 5 && b[0] == '%' && b[1] == 'P' && b[2] == 'D' && b[3] == 'F' && b[4] == '-') return Kind.PDF;
    if (b.length >= 12 && b[4] == 'f' && b[5] == 't' && b[6] == 'y' && b[7] == 'p') return Kind.MP4;
    if (b.length >= 4 && (b[0] & 0xFF) == 0x1A && (b[1] & 0xFF) == 0x45 && (b[2] & 0xFF) == 0xDF && (b[3] & 0xFF) == 0xA3) return Kind.WEBM;
    return null;
  }

  public Media upload(MultipartFile file, String alt) {
    if (file == null || file.isEmpty()) throw ApiException.badRequest("Attach a file in the \"file\" field");
    byte[] raw;
    try {
      raw = file.getBytes();
    } catch (IOException e) {
      throw ApiException.badRequest("Could not read the upload");
    }
    Kind kind = detect(raw);
    if (kind == null) throw ApiException.badRequest("Only JPEG, PNG, WebP images, PDF files or MP4 / WebM videos are allowed");
    boolean video = kind == Kind.MP4 || kind == Kind.WEBM;
    if (raw.length > (video ? MAX_VIDEO : MAX_FILE)) throw ApiException.badRequest(video ? "Videos can be up to 25 MB" : "Files can be up to 5 MB");

    byte[] data = raw;
    String ext = kind == Kind.MP4 ? "mp4" : kind == Kind.WEBM ? "webm" : "pdf";
    String mime = kind == Kind.MP4 ? "video/mp4" : kind == Kind.WEBM ? "video/webm" : "application/pdf";
    int width = 0;
    int height = 0;
    String lqip = null;

    if (kind != Kind.PDF && !video) {
      try {
        checkDimensions(raw);
        // Re-encoding strips EXIF (incl. GPS), applies the camera's rotation, and caps the size.
        // WebP can be read but not written by the JDK, so it becomes PNG (if transparent) or JPEG.
        boolean png = kind == Kind.PNG || (kind == Kind.WEBP && hasAlpha(raw));
        ext = png ? "png" : "jpg";
        mime = png ? "image/png" : "image/jpeg";
        data = resize(raw, ext);
        BufferedImage out = ImageIO.read(new ByteArrayInputStream(data));
        width = out.getWidth();
        height = out.getHeight();
        lqip = "data:image/jpeg;base64," + Base64.getEncoder().encodeToString(tiny(data));
      } catch (IOException | RuntimeException e) {
        if (e instanceof ApiException api) throw api;
        throw ApiException.badRequest("That image could not be read");
      }
    }

    StorageDriver.Stored stored = storage.save(data, ext);
    Media m = new Media();
    m.setUrl(stored.url());
    m.setPublicId(stored.publicId());
    m.setProvider(stored.provider());
    m.setMime(mime);
    m.setFormat(ext);
    m.setWidth(width);
    m.setHeight(height);
    m.setBytes(data.length);
    m.setAlt(cap(alt, 300));
    m.setLqip(lqip);
    String original = file.getOriginalFilename();
    m.setOriginalName(original == null ? null : cap(original, 200));
    return media.save(m);
  }

  private static void checkDimensions(byte[] raw) throws IOException {
    try (ImageInputStream in = ImageIO.createImageInputStream(new ByteArrayInputStream(raw))) {
      Iterator<ImageReader> readers = ImageIO.getImageReaders(in);
      if (!readers.hasNext()) throw ApiException.badRequest("That image could not be read");
      ImageReader r = readers.next();
      try {
        r.setInput(in);
        if ((long) r.getWidth(0) * r.getHeight(0) > MAX_PIXELS) throw ApiException.badRequest("That image is too large (over 40 megapixels)");
      } finally {
        r.dispose();
      }
    }
  }

  private static boolean hasAlpha(byte[] raw) throws IOException {
    BufferedImage img = ImageIO.read(new ByteArrayInputStream(raw));
    return img != null && img.getColorModel().hasAlpha();
  }

  private static byte[] resize(byte[] raw, String format) throws IOException {
    BufferedImage src = ImageIO.read(new ByteArrayInputStream(raw));
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    var builder = Thumbnails.of(new ByteArrayInputStream(raw));
    if (Math.max(src.getWidth(), src.getHeight()) > MAX_EDGE) builder.size(MAX_EDGE, MAX_EDGE);
    else builder.scale(1.0);
    builder.outputFormat(format).outputQuality(0.9).toOutputStream(out);
    return out.toByteArray();
  }

  private static byte[] tiny(byte[] image) throws IOException {
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    Thumbnails.of(new ByteArrayInputStream(image)).size(16, 16).outputFormat("jpg").outputQuality(0.4).toOutputStream(out);
    return out.toByteArray();
  }

  private static String cap(String s, int max) {
    String t = s == null ? "" : s.trim();
    return t.length() > max ? t.substring(0, max) : t;
  }

  @Transactional(readOnly = true)
  public List<Media> list() {
    return media.findAllByOrderByIdDesc();
  }

  public Media updateAlt(String id, String alt) {
    Media m = media.findById(Ids.parse(id)).orElseThrow(ApiException::notFoundDefault);
    m.setAlt(cap(alt, 300));
    return m;
  }

  /** Where an image is used, so it can't be deleted out from under a page. */
  @Transactional(readOnly = true)
  public List<String> usage(long id) {
    List<String> used = new ArrayList<>();
    if (settings.usesMedia(id)) used.add("settings");
    for (Section s : sections.usingMedia(id)) used.add("section:" + s.getKey());
    String key = String.valueOf(id);
    projects.findAll().forEach(p -> {
      if (Long.valueOf(id).equals(p.getCover()) || Long.valueOf(id).equals(p.getClip()) || p.getScreens().contains(key)) used.add("project:" + p.getSlug());
    });
    return used;
  }

  public void delete(String rawId) {
    long id = Ids.parse(rawId);
    Media m = media.findById(id).orElseThrow(ApiException::notFoundDefault);
    List<String> usedBy = usage(id);
    if (!usedBy.isEmpty()) throw ApiException.conflict("This file is still in use", java.util.Map.of("usedBy", usedBy));
    media.delete(m);
    media.flush();
    storage.remove(m.getPublicId());
  }

  /** 400 unless the id points at an uploaded file of the given kind (mime prefix, e.g. "video/"). */
  @Transactional(readOnly = true)
  public void requireKind(Long id, String field, String mimePrefix, String message) {
    if (id == null) return;
    Media m = media.findById(id).orElseThrow(() -> ApiException.invalid("Validation failed", List.of(new ApiException.FieldIssue(field, "That file no longer exists"))));
    if (m.getMime() == null || !m.getMime().startsWith(mimePrefix)) {
      throw ApiException.invalid("Validation failed", List.of(new ApiException.FieldIssue(field, message)));
    }
  }

  /** 400 unless the id points at an uploaded file; used when saving anything that references an image. */
  @Transactional(readOnly = true)
  public void requireExists(Long id, String field) {
    if (id != null && !media.existsById(id)) {
      throw ApiException.invalid("Validation failed", List.of(new ApiException.FieldIssue(field, "That image no longer exists")));
    }
  }
}
