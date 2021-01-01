package com.worthworth.scaffold.bootstrap;

import com.google.common.flogger.FluentLogger;
import com.google.common.io.CharStreams;
import com.google.gson.Gson;
import com.google.inject.Singleton;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.io.OutputStreamWriter;
import java.lang.annotation.Annotation;
import java.lang.reflect.Type;
import java.nio.charset.StandardCharsets;
import javax.inject.Inject;
import javax.ws.rs.WebApplicationException;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.MultivaluedMap;
import javax.ws.rs.ext.MessageBodyReader;
import javax.ws.rs.ext.MessageBodyWriter;

// This class is largely copied from the following resource:
// https://howtodoinjava.com/jersey/jax-rs-gson-example/

/** Hooks up Jersey, our REST framework, to GSON, our JSON (de)serialization library. */
@Singleton
final class JerseyGsonAdapter implements MessageBodyWriter<Object>, MessageBodyReader<Object> {

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Gson gson;

  @Inject
  JerseyGsonAdapter(Gson gson) {
    this.gson = gson;
  }

  @Override
  public boolean isReadable(
      Class<?> type,
      Type genericType,
      java.lang.annotation.Annotation[] annotations,
      MediaType mediaType) {
    return true;
  }

  @Override
  public Object readFrom(
      Class<Object> type,
      Type genericType,
      Annotation[] annotations,
      MediaType mediaType,
      MultivaluedMap<String, String> httpHeaders,
      InputStream entityStream) {
    String json;
    try (InputStreamReader streamReader =
        new InputStreamReader(entityStream, StandardCharsets.UTF_8)) {
      json = CharStreams.toString(streamReader);
    } catch (IOException e) {
      throw new RuntimeException(e);
    }
    try {
      Type jsonType;
      if (type.equals(genericType)) {
        jsonType = type;
      } else {
        jsonType = genericType;
      }
      return gson.fromJson(json, jsonType);
    } catch (RuntimeException e) {
      logger.atSevere().log("could not parse JSON input: %s", json);
      throw e;
    }
  }

  @Override
  public boolean isWriteable(
      Class<?> type, Type genericType, Annotation[] annotations, MediaType mediaType) {
    return true;
  }

  @Override
  public long getSize(
      Object object,
      Class<?> type,
      Type genericType,
      Annotation[] annotations,
      MediaType mediaType) {
    return -1;
  }

  @Override
  public void writeTo(
      Object object,
      Class<?> type,
      Type genericType,
      Annotation[] annotations,
      MediaType mediaType,
      MultivaluedMap<String, Object> httpHeaders,
      OutputStream entityStream)
      throws IOException, WebApplicationException {
    try (OutputStreamWriter writer = new OutputStreamWriter(entityStream, StandardCharsets.UTF_8)) {
      Type jsonType;
      if (type.equals(genericType)) {
        jsonType = type;
      } else {
        jsonType = genericType;
      }
      gson.toJson(object, jsonType, writer);
    }
  }
}
