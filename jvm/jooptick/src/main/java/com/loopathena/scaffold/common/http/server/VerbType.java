package com.loopathena.scaffold.common.http.server;

/** "Verb" is short for HTTP method. */
public enum VerbType {
  /** Requires a sub-path, e.g., {@code /foo/:id}. */
  TRANSITIVE(true, false),
  /** Top-level only, e.g., {@code /foo} or {@code /foo/}. Does not accept sub-paths. */
  INTRANSITIVE(false, true);

  private final boolean withSubPath;
  private final boolean withoutSubPath;

  VerbType(boolean withSubPath, boolean withoutSubPath) {
    this.withSubPath = withSubPath;
    this.withoutSubPath = withoutSubPath;
  }

  public boolean hasSubPath() {
    return withSubPath;
  }

  public boolean hasNoSubPath() {
    return withoutSubPath;
  }
}
