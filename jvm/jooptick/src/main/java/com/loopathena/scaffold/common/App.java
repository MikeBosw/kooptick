package com.loopathena.scaffold.common;

import com.kooptick.jooptick.fooptick.endpoint.FooptickHookedEndpointModule;
import com.kooptick.jooptick.fooptick.endpoint.FooptickNettedEndpointModule;

public enum App {
  JOOPTICK,
  /** See {@link FooptickNettedEndpointModule} */
  FOOPTICK_NETTED,
  /** See {@link FooptickHookedEndpointModule} */
  FOOPTICK_HOOKED,
  CLI_TOOL,
}
