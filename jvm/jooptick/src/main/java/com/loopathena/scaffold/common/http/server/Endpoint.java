package com.loopathena.scaffold.common.http.server;

import javax.ws.rs.Path;
import spark.Route;

/** A single REST endpoint, e.g., {@code /foo}. */
public interface Endpoint extends Route {
  static String path(Class<? extends Endpoint> endpoint) {
    return endpoint.getDeclaredAnnotation(Path.class).value();
  }

  /**
   * Returns whether this endpoint handles the given verb. Must return true for at least one
   * combination.
   */
  boolean handles(Verb verb, VerbType verbType);

  /**
   * If sub-paths are supported, the name to use for the sub-path's value. By default, this value is
   * {@code ":target"}.
   *
   * <p>For example, if the path of this {@link Endpoint} is {@code foo} and a request was made to
   * {@code foo/123}, then if you use {@link spark.Request#params()} from {@link Endpoint#handle},
   * you will see therein a param whose value is 123 and whose name is whatever this method returns.
   */
  default String pathParam() {
    return ":target";
  }

  default String path() {
    return path(this.getClass());
  }

  default String mimeType() {
    return "application/json";
  }
}
