package com.kooptick.jooptick;

import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import org.junit.jupiter.api.Test;

class JooptickTest {
  @Test
  void test_createInjector_success() {
    Modules.injector(Env.DEV, App.JOOPTICK_IGNITE).getInstance(Jooptick.class);
  }
}
