package com.worthworth.scaffold.common.flags;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableSet;
import org.flagz.Flagz;

/** A utility for parsing any flags passed in as command-line arguments. */
public final class Flags {
  private Flags() {}

  public static void initFlagz(String[] args) {
    String thisPkg = Flags.class.getPackage().getName();
    String flagPkg = thisPkg.substring(0, thisPkg.lastIndexOf("."));
    Flagz.parse(args, ImmutableList.of(flagPkg), ImmutableSet.of());
  }
}
