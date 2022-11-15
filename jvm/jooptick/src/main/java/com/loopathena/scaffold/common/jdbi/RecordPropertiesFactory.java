package com.loopathena.scaffold.common.jdbi;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.collect.ImmutableMap;
import io.leangen.geantyref.GenericTypeReflector;
import java.lang.annotation.Annotation;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.lang.reflect.RecordComponent;
import java.lang.reflect.Type;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;
import org.jdbi.v3.core.config.ConfigRegistry;
import org.jdbi.v3.core.mapper.reflect.internal.PojoProperties;
import org.jdbi.v3.core.mapper.reflect.internal.PojoPropertiesFactory;
import org.jdbi.v3.core.qualifier.QualifiedType;
import org.jdbi.v3.core.qualifier.Qualifiers;

final class RecordPropertiesFactory<T> implements PojoPropertiesFactory {
  private static final SnakeCaseStrategy SNAKE_CASE = new SnakeCaseStrategy();
  private final PojoProperties<T> properties;

  public RecordPropertiesFactory(Class<T> type) {
    this.properties = createProperties(type);
  }

  private static <E> PojoProperties<E> createProperties(Class<E> type) {
    return new PojoProperties<>(type) {
      private final AtomicReference<ImmutableMap<String, ? extends PojoProperty<E>>> properties =
          new AtomicReference<>();

      @Override
      public Map<String, ? extends PojoProperty<E>> getProperties() {
        return this.properties.updateAndGet(
            p -> {
              if (p != null) {
                return p;
              }
              ImmutableMap.Builder<String, PojoProperty<E>> properties = ImmutableMap.builder();
              RecordComponent[] components = type.getRecordComponents();
              checkArgument(components != null, "not a record type: %s", type);
              for (RecordComponent component : components) {
                String name = component.getName();
                PojoProperty<E> property = getPojoProperty(component);
                properties.put(name, property);
                String snakeCase = SNAKE_CASE.translate(name);
                if (!snakeCase.equals(name)) {
                  properties.put(snakeCase, property);
                }
              }
              try {
                return properties.build();
              } catch (IllegalStateException e) {
                throw new IllegalArgumentException(
                    "record of type %s has ambiguously named fields that would break snake-case"
                        .formatted(type),
                    e);
              }
            });
      }

      @Override
      public PojoBuilder<E> create() {
        return new PojoBuilder<>() {
          @Override
          public void set(String property, Object value) {
            throw new UnsupportedOperationException(
                ("To create record types, use the general-purpose tools, e.g., ConstructorMapper. "
                        + "Cannot set property %s of %s to %s.")
                    .formatted(property, getType(), value));
          }

          @Override
          public E build() {
            throw new UnsupportedOperationException(
                "To create record types, use the general-purpose tools, e.g., ConstructorMapper.");
          }
        };
      }

      private PojoProperty<E> getPojoProperty(RecordComponent component) {
        String name = component.getName();
        Method accessor = component.getAccessor();
        return new PojoProperty<>() {

          @Override
          public String getName() {
            return name;
          }

          @Override
          public QualifiedType<?> getQualifiedType() {
            return QualifiedType.of(GenericTypeReflector.getExactReturnType(accessor, type))
                .withAnnotations(new Qualifiers().findFor(accessor));
          }

          @Override
          public <A extends Annotation> Optional<A> getAnnotation(Class<A> anno) {
            return Optional.empty();
          }

          @Override
          public Object get(E pojo) {
            try {
              return accessor.invoke(pojo);
            } catch (IllegalAccessException | InvocationTargetException e) {
              throw new RuntimeException(
                  "failed to get property %s from record of type %s: %s"
                      .formatted(name, type, pojo),
                  e);
            }
          }
        };
      }
    };
  }

  public static <E> RecordPropertiesFactory<E> of(Class<E> type) {
    return new RecordPropertiesFactory<>(type);
  }

  @Override
  public PojoProperties<T> create(Type type, ConfigRegistry config) {
    return this.properties;
  }
}
