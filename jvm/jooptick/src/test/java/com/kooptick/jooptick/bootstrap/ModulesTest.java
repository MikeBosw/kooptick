package com.kooptick.jooptick.bootstrap;

import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import org.junit.jupiter.api.Test;

class ModulesTest {
  @Test
  void createInjector_success() {
    Modules.injector(Env.TEST, App.JOOPTICK_IGNITE);
  }
}
