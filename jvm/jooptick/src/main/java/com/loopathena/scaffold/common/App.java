package com.loopathena.scaffold.common;

import com.kooptick.jooptick.fooptick.endpoint.FooptickChattyEndpointModule;
import com.kooptick.jooptick.fooptick.endpoint.FooptickHookedEndpointModule;

public enum App {
  /**
   * Jooptick Ignite is the long-lived, singleton process that keeps the machine moving: kicks off
   * imports (see {@link #JOOPTICK_IMP}), processes recently received Stripe events, sends invoice
   * emails, alerts me when shit happens, etc. Anything that can be handled asynchronously, in the
   * background, with minimal resources and without being visible to the internet is handled by
   * Jooptick Ignite. "Jooptick" refers to the Java side of Kooptick.
   */
  JOOPTICK_IGNITE,
  /**
   * Jooptick Imp is a short-lived GCR process that does n-minute chunks of actual import work at
   * the behest of {@link #JOOPTICK_IGNITE}. There can be many Jooptick Imp processes in existence
   * at one time, unlike Jooptick Ignite. "Jooptick" refers to the Java side of Kooptick.
   */
  JOOPTICK_IMP,
  /** Fooptick endpoints receive internet traffic. See {@link FooptickChattyEndpointModule} */
  FOOPTICK_CHATTY,
  /** Fooptick endpoints receive internet traffic. See {@link FooptickHookedEndpointModule} */
  FOOPTICK_HOOKED,
  CLI_TOOL,
  /** The frontend. */
  FRONTEND,
}
