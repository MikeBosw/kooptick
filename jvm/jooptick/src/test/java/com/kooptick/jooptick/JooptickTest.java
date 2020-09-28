package com.kooptick.jooptick;

import com.worthworth.scaffold.bootstrap.Modules;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.common.Env;
import org.junit.jupiter.api.Test;

class JooptickTest {
  @Test
  void test_createInjector_success() {
    Modules.injector(Env.DEV, App.JOOPTICK).getInstance(Jooptick.class);
  }
}
