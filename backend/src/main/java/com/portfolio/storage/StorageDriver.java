package com.portfolio.storage;

/** Where uploaded bytes live. Local disk today; a Cloudinary or S3 driver can implement the same interface. */
public interface StorageDriver {
  record Stored(String url, String publicId, String provider) {}

  Stored save(byte[] data, String ext);

  void remove(String publicId);
}
