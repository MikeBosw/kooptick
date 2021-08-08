package com.kooptick.jooptick.bootstrap;

import com.worthworth.scaffold.bootstrap.Modules;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.common.Env;
import org.junit.jupiter.api.Test;

class ModulesTest {
  @Test
  void createInjector_success() {
    Modules.injector(Env.TEST, App.JOOPTICK);
  }
}
