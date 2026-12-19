package com.portfolio.storage;

/** Where uploaded bytes live: the database (default) or local disk, chosen by STORAGE. */
public interface StorageDriver {
  record Stored(String url, String publicId, String provider) {}

  Stored save(byte[] data, String ext);

  void remove(String publicId);
}
