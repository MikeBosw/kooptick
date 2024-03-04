package com.kooptick.jooptick;

import com.kooptick.jooptick.modules.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import org.junit.jupiter.api.Test;

class JooptickTest {
  @Test
  void test_createInjector_success() {
    Modules.injector(Env.DEV, App.JOOPTICK_IGNITE).getInstance(Jooptick.class);
  }
}
