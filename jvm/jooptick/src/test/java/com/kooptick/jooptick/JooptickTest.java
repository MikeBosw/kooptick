package com.kooptick.jooptick;

import com.kooptick.jooptick.bootstrap.Modules;
import com.kooptick.jooptick.common.App;
import com.kooptick.jooptick.common.Env;
import org.junit.jupiter.api.Test;

class JooptickTest {
  @Test
  void test_createInjector_success() {
    Modules.injector(Env.DEV, App.JOOPTICK).getInstance(Jooptick.class);
  }
}
