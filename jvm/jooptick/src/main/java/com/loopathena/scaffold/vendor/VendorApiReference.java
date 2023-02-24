package com.loopathena.scaffold.vendor;

import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

/**
 * For methods that work with a given 3rd-party service but are no longer needed. We tend to keep
 * such methods around even though unused because it's such a pain to re-discover the API and
 * re-write the code.
 */
@Retention(RetentionPolicy.SOURCE)
public @interface VendorApiReference {
  String url();
}
