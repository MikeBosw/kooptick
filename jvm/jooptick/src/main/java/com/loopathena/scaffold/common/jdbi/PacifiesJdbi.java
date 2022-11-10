package com.loopathena.scaffold.common.jdbi;

import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

/**
 * For methods that would not exist but for some kludgy need to pacify JDBI for query simplicity.
 */
@Retention(RetentionPolicy.SOURCE)
public @interface PacifiesJdbi {}
