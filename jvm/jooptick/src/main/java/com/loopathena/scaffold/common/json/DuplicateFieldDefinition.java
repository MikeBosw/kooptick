package com.loopathena.scaffold.common.json;

public class DuplicateFieldDefinition extends IllegalArgumentException {
  DuplicateFieldDefinition(String message, Throwable cause) {
    super(message, cause);
  }
}
