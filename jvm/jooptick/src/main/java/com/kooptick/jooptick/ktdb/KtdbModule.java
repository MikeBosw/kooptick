package com.kooptick.jooptick.ktdb;

import com.google.common.collect.ImmutableSet;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.kooptick.jooptick.entity.alert.KooptianEvent;
import com.loopathena.scaffold.common.jdbi.JdbiBindableRecords;

public class KtdbModule extends AbstractModule {
  @Provides
  JdbiBindableRecords provideRecordTypes() {
    return new JdbiBindableRecords(ImmutableSet.of(KooptianEvent.class));
  }
}
