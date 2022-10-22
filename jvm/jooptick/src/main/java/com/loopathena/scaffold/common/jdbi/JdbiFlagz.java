package com.loopathena.scaffold.common.jdbi;

import com.google.common.base.Strings;
import org.flagz.Flag;
import org.flagz.FlagInfo;

public final class JdbiFlagz {
  @FlagInfo(name = "db", altName = "database", help = "the name of the database")
  public static final Flag<String> DB_DATABASE = org.flagz.Flagz.valueOf("kooptick");

  @FlagInfo(name = "db_user", altName = "database_user", help = "the database user")
  public static final Flag<String> DB_USER = org.flagz.Flagz.valueOf("postgres");

  public static final String DB_PASS = Strings.nullToEmpty(System.getenv("DB_PASS"));

  @FlagInfo(name = "db_host", altName = "database_host", help = "the database host")
  public static final Flag<String> DB_HOST = org.flagz.Flagz.valueOf("ktdb");

  private JdbiFlagz() {}
}
