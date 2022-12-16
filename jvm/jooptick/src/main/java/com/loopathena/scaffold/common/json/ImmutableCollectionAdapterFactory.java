package com.loopathena.scaffold.common.json;

import com.google.common.collect.ImmutableCollection;
import com.google.common.collect.Maps;
import com.google.gson.Gson;
import com.google.gson.TypeAdapter;
import com.google.gson.TypeAdapterFactory;
import com.google.gson.reflect.TypeToken;
import com.google.gson.stream.JsonReader;
import com.google.gson.stream.JsonWriter;
import java.io.IOException;
import java.lang.reflect.*;
import java.util.Collection;
import java.util.concurrent.ConcurrentMap;

@SuppressWarnings("rawtypes")
public class ImmutableCollectionAdapterFactory implements TypeAdapterFactory {
  private static final ConcurrentMap<Class, Method> factoryMethodByType = Maps.newConcurrentMap();

  private ImmutableCollectionAdapterFactory() {}

  public static TypeAdapterFactory create() {
    return new ImmutableCollectionAdapterFactory();
  }

  @SuppressWarnings("unchecked")
  private static <T> TypeToken<Collection> getCollectionType(TypeToken<T> type) {
    Type[] typeParameters;
    if (type.getType() instanceof Class clazz) {
      typeParameters = clazz.getTypeParameters();
    } else {
      typeParameters = ((ParameterizedType) type.getType()).getActualTypeArguments();
    }
    return (TypeToken<Collection>) TypeToken.getParameterized(Collection.class, typeParameters);
  }

  private static Method getFactoryMethod(TypeToken<Collection> type) {
    try {
      return type.getRawType().getMethod("copyOf", Collection.class);
    } catch (NoSuchMethodException e) {
      throw new RuntimeException(e);
    }
  }

  @Override
  @SuppressWarnings("unchecked")
  public <T> TypeAdapter<T> create(Gson gson, TypeToken<T> type) {
    return (TypeAdapter<T>) createImpl(gson, (TypeToken<Collection>) type);
  }

  private TypeAdapter<Collection> createImpl(Gson gson, TypeToken<Collection> type) {
    if (!ImmutableCollection.class.isAssignableFrom(type.getRawType())) {
      return null;
    }
    TypeAdapter<Collection> collectionAdapter = gson.getAdapter(getCollectionType(type));

    return new TypeAdapter<>() {
      @Override
      public void write(JsonWriter out, Collection value) throws IOException {
        collectionAdapter.write(out, value);
      }

      @Override
      public Collection read(JsonReader in) throws IOException {
        try {
          return (Collection)
              factoryMethodByType
                  .computeIfAbsent(type.getRawType(), t -> getFactoryMethod(type))
                  .invoke(type.getRawType(), collectionAdapter.read(in));
        } catch (IllegalAccessException | InvocationTargetException e) {
          throw new RuntimeException(e);
        }
      }
    };
  }
}
