package com.worthworth.scaffold.common.jdbi;

import java.lang.reflect.Type;
import java.util.Collection;
import java.util.Optional;
import org.jdbi.v3.core.argument.NamedArgumentFinder;
import org.jdbi.v3.core.argument.internal.ObjectPropertyNamedArgumentFinder;
import org.jdbi.v3.core.argument.internal.TypedValue;
import org.jdbi.v3.core.config.ConfigRegistry;
import org.jdbi.v3.core.mapper.reflect.internal.PojoProperties;
import org.jdbi.v3.core.mapper.reflect.internal.PojoTypes;
import org.jdbi.v3.core.statement.StatementContext;
import org.jdbi.v3.core.statement.UnableToCreateStatementException;

public final class RecordPropertyArguments<T> extends ObjectPropertyNamedArgumentFinder {
  private final PojoProperties<?> properties;

  public RecordPropertyArguments(String prefix, Object obj, Type type, ConfigRegistry config) {
    this(
        prefix,
        obj,
        config
            .get(PojoTypes.class)
            .findFor(type)
            .orElseThrow(
                () ->
                    new UnableToCreateStatementException(
                        "Couldn't find pojo type of " + obj.getClass())));
  }

  RecordPropertyArguments(String prefix, Object obj, PojoProperties<?> properties) {
    super(prefix, obj);
    this.properties = properties;
  }

  @Override
  protected Optional<TypedValue> getValue(String name, StatementContext ctx) {
    return Optional.ofNullable(properties.getProperties().get(name))
        .map(PojoProperties.PojoProperty.class::cast)
        .map(this::toTypedValue);
  }

  @SuppressWarnings("unchecked")
  private TypedValue toTypedValue(PojoProperties.PojoProperty<T> p) {
    return new TypedValue(p.getQualifiedType(), p.get((T) obj));
  }

  @Override
  public Collection<String> getNames() {
    return properties.getProperties().keySet();
  }

  @Override
  protected NamedArgumentFinder getNestedArgumentFinder(TypedValue value) {
    throw new UnsupportedOperationException("not yet implemented");
  }

  @Override
  public String toString() {
    return "{lazy bean property arguments \"" + obj + "\"}";
  }
}
