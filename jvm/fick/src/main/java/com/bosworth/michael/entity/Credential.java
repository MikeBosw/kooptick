package com.bosworth.michael.entity;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.auto.value.AutoValue;
import com.google.gson.Gson;
import com.google.gson.TypeAdapter;
import java.security.SecureRandom;
import org.mindrot.jbcrypt.BCrypt;

/**
 * A credential encapsulating a password. A salted hash of the password, as well as the salt used
 * for said hash, are attributes of the credential. The plain-text password is not stored as an
 * attribute.
 */
@AutoValue
public abstract class Credential {

  public static final int MIN_PASSWORD_LENGTH = 9;

  /**
   * Creates a credential.
   *
   * @param plainTextPassword The plain-text password to be saltily hashed.
   * @param salt The salt to use when hashing the plain-text password. Always use {@link
   *     #createSalt()} to create a valid salt.
   */
  public static Credential create(String plainTextPassword, String salt) {
    checkArgument(plainTextPassword.length() >= MIN_PASSWORD_LENGTH, "Password too short.");
    return new AutoValue_Credential(hash(plainTextPassword, salt), salt);
  }

  /** The salted hash of the plain-text password. */
  public abstract String saltedHash();

  /** The salt used to hash the plain-text password. */
  public abstract String salt();

  public static String createSalt() {
    return BCrypt.gensalt(10, new SecureRandom());
  }

  public static TypeAdapter<Credential> typeAdapter(Gson gson) {
    return new AutoValue_Credential.GsonTypeAdapter(gson);
  }

  private static String hash(String plainTextPassword, String salt) {
    return BCrypt.hashpw(plainTextPassword, salt);
  }

  @Override
  public String toString() {
    return "Credential{}";
  }
}
