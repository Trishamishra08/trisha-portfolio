package com.portfolio.util;

import com.portfolio.exception.ApiException;

public final class Ids {
  private Ids() {}

  /** Ids travel as strings in JSON (see the admin and site clients); parse them back to numbers here. */
  public static long parse(String raw) {
    try {
      return Long.parseLong(raw);
    } catch (NumberFormatException | NullPointerException e) {
      throw ApiException.badRequest("Invalid id");
    }
  }

  public static String str(Long id) {
    return id == null ? null : String.valueOf(id);
  }
}
