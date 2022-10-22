package com.loopathena.scaffold.common.map;

import java.util.AbstractCollection;
import java.util.AbstractSet;
import java.util.Collection;
import java.util.Iterator;
import java.util.Map;
import java.util.Set;
import javax.validation.constraints.NotNull;

/** Make sure to override toString, equals, and hashCode using the associated helper methods. */
public interface DefaultMap<K, V> extends Map<K, V> {
  // Query Operations

  /**
   * {@inheritDoc}
   *
   * @implSpec This implementation returns {@code entrySet().size()}.
   */
  default int size() {
    return entrySet().size();
  }

  /**
   * {@inheritDoc}
   *
   * @implSpec This implementation returns {@code size() == 0}.
   */
  default boolean isEmpty() {
    return size() == 0;
  }

  /**
   * {@inheritDoc}
   *
   * @implSpec This implementation iterates over {@code entrySet()} searching for an entry with the
   *     specified value. If such an entry is found, {@code true} is returned. If the iteration
   *     terminates without finding such an entry, {@code false} is returned. Note that this
   *     implementation requires linear time in the size of the map.
   * @throws ClassCastException {@inheritDoc}
   * @throws NullPointerException {@inheritDoc}
   */
  default boolean containsValue(Object value) {
    Iterator<Entry<K, V>> i = entrySet().iterator();
    if (value == null) {
      while (i.hasNext()) {
        Entry<K, V> e = i.next();
        if (e.getValue() == null) return true;
      }
    } else {
      while (i.hasNext()) {
        Entry<K, V> e = i.next();
        if (value.equals(e.getValue())) return true;
      }
    }
    return false;
  }

  /**
   * {@inheritDoc}
   *
   * @implSpec This implementation iterates over {@code entrySet()} searching for an entry with the
   *     specified key. If such an entry is found, {@code true} is returned. If the iteration
   *     terminates without finding such an entry, {@code false} is returned. Note that this
   *     implementation requires linear time in the size of the map; many implementations will
   *     override this method.
   * @throws ClassCastException {@inheritDoc}
   * @throws NullPointerException {@inheritDoc}
   */
  default boolean containsKey(Object key) {
    Iterator<Entry<K, V>> i = entrySet().iterator();
    if (key == null) {
      while (i.hasNext()) {
        Entry<K, V> e = i.next();
        if (e.getKey() == null) return true;
      }
    } else {
      while (i.hasNext()) {
        Entry<K, V> e = i.next();
        if (key.equals(e.getKey())) return true;
      }
    }
    return false;
  }

  /**
   * {@inheritDoc}
   *
   * @implSpec This implementation iterates over {@code entrySet()} searching for an entry with the
   *     specified key. If such an entry is found, the entry's value is returned. If the iteration
   *     terminates without finding such an entry, {@code null} is returned. Note that this
   *     implementation requires linear time in the size of the map; many implementations will
   *     override this method.
   * @throws ClassCastException {@inheritDoc}
   * @throws NullPointerException {@inheritDoc}
   */
  default V get(Object key) {
    Iterator<Entry<K, V>> i = entrySet().iterator();
    if (key == null) {
      while (i.hasNext()) {
        Entry<K, V> e = i.next();
        if (e.getKey() == null) return e.getValue();
      }
    } else {
      while (i.hasNext()) {
        Entry<K, V> e = i.next();
        if (key.equals(e.getKey())) return e.getValue();
      }
    }
    return null;
  }

  // Modification Operations

  /**
   * {@inheritDoc}
   *
   * @implSpec This implementation always throws an {@code UnsupportedOperationException}.
   * @throws UnsupportedOperationException {@inheritDoc}
   * @throws ClassCastException {@inheritDoc}
   * @throws NullPointerException {@inheritDoc}
   * @throws IllegalArgumentException {@inheritDoc}
   */
  default V put(K key, V value) {
    throw new UnsupportedOperationException();
  }

  /**
   * {@inheritDoc}
   *
   * @implSpec This implementation iterates over {@code entrySet()} searching for an entry with the
   *     specified key. If such an entry is found, its value is obtained with its {@code getValue}
   *     operation, the entry is removed from the collection (and the backing map) with the
   *     iterator's {@code remove} operation, and the saved value is returned. If the iteration
   *     terminates without finding such an entry, {@code null} is returned. Note that this
   *     implementation requires linear time in the size of the map; many implementations will
   *     override this method.
   *     <p>Note that this implementation throws an {@code UnsupportedOperationException} if the
   *     {@code entrySet} iterator does not support the {@code remove} method and this map contains
   *     a mapping for the specified key.
   * @throws UnsupportedOperationException {@inheritDoc}
   * @throws ClassCastException {@inheritDoc}
   * @throws NullPointerException {@inheritDoc}
   */
  default V remove(Object key) {
    Iterator<Entry<K, V>> i = entrySet().iterator();
    Entry<K, V> correctEntry = null;
    if (key == null) {
      while (correctEntry == null && i.hasNext()) {
        Entry<K, V> e = i.next();
        if (e.getKey() == null) correctEntry = e;
      }
    } else {
      while (correctEntry == null && i.hasNext()) {
        Entry<K, V> e = i.next();
        if (key.equals(e.getKey())) correctEntry = e;
      }
    }

    V oldValue = null;
    if (correctEntry != null) {
      oldValue = correctEntry.getValue();
      i.remove();
    }
    return oldValue;
  }

  // Bulk Operations

  /**
   * {@inheritDoc}
   *
   * @implSpec This implementation iterates over the specified map's {@code entrySet()} collection,
   *     and calls this map's {@code put} operation once for each entry returned by the iteration.
   *     <p>Note that this implementation throws an {@code UnsupportedOperationException} if this
   *     map does not support the {@code put} operation and the specified map is nonempty.
   * @throws UnsupportedOperationException {@inheritDoc}
   * @throws ClassCastException {@inheritDoc}
   * @throws NullPointerException {@inheritDoc}
   * @throws IllegalArgumentException {@inheritDoc}
   */
  default void putAll(Map<? extends K, ? extends V> m) {
    for (Entry<? extends K, ? extends V> e : m.entrySet()) put(e.getKey(), e.getValue());
  }

  /**
   * {@inheritDoc}
   *
   * @implSpec This implementation calls {@code entrySet().clear()}.
   *     <p>Note that this implementation throws an {@code UnsupportedOperationException} if the
   *     {@code entrySet} does not support the {@code clear} operation.
   * @throws UnsupportedOperationException {@inheritDoc}
   */
  default void clear() {
    entrySet().clear();
  }

  // Views

  /**
   * {@inheritDoc}
   *
   * @implSpec This implementation returns a set that subclasses {@link AbstractSet}. The subclass's
   *     iterator method returns a "wrapper object" over this map's {@code entrySet()} iterator. The
   *     {@code size} method delegates to this map's {@code size} method and the {@code contains}
   *     method delegates to this map's {@code containsKey} method.
   *     <p>The set is created the first time this method is called, and returned in response to all
   *     subsequent calls. No synchronization is performed, so there is a slight chance that
   *     multiple calls to this method will not all return the same set.
   */
  default Set<K> keySetHelper() {
    return new AbstractSet<>() {
      @NotNull
      public Iterator<K> iterator() {
        return new Iterator<>() {
          private final Iterator<Entry<K, V>> i = entrySet().iterator();

          public boolean hasNext() {
            return i.hasNext();
          }

          public K next() {
            return i.next().getKey();
          }

          public void remove() {
            i.remove();
          }
        };
      }

      public int size() {
        return DefaultMap.this.size();
      }

      public boolean isEmpty() {
        return DefaultMap.this.isEmpty();
      }

      public void clear() {
        DefaultMap.this.clear();
      }

      public boolean contains(Object k) {
        return DefaultMap.this.containsKey(k);
      }
    };
  }

  /**
   * {@inheritDoc}
   *
   * @implSpec This implementation returns a collection that subclasses {@link AbstractCollection}.
   *     The subclass's iterator method returns a "wrapper object" over this map's {@code
   *     entrySet()} iterator. The {@code size} method delegates to this map's {@code size} method
   *     and the {@code contains} method delegates to this map's {@code containsValue} method.
   *     <p>The collection is created the first time this method is called, and returned in response
   *     to all subsequent calls. No synchronization is performed, so there is a slight chance that
   *     multiple calls to this method will not all return the same collection.
   */
  default Collection<V> valuesHelper() {
    return new AbstractCollection<>() {
      @NotNull
      public Iterator<V> iterator() {
        return new Iterator<>() {
          private final Iterator<Entry<K, V>> i = entrySet().iterator();

          public boolean hasNext() {
            return i.hasNext();
          }

          public V next() {
            return i.next().getValue();
          }

          public void remove() {
            i.remove();
          }
        };
      }

      public int size() {
        return DefaultMap.this.size();
      }

      public boolean isEmpty() {
        return DefaultMap.this.isEmpty();
      }

      public void clear() {
        DefaultMap.this.clear();
      }

      public boolean contains(Object v) {
        return DefaultMap.this.containsValue(v);
      }
    };
  }

  @NotNull
  Set<Entry<K, V>> entrySet();

  // Comparison and hashing

  /**
   * Compares the specified object with this map for equality. Returns {@code true} if the given
   * object is also a map and the two maps represent the same mappings. More formally, two maps
   * {@code m1} and {@code m2} represent the same mappings if {@code
   * m1.entrySet().equals(m2.entrySet())}. This ensures that the {@code equals} method works
   * properly across different implementations of the {@code Map} interface.
   *
   * @implSpec This implementation first checks if the specified object is this map; if so it
   *     returns {@code true}. Then, it checks if the specified object is a map whose size is
   *     identical to the size of this map; if not, it returns {@code false}. If so, it iterates
   *     over this map's {@code entrySet} collection, and checks that the specified map contains
   *     each mapping that this map contains. If the specified map fails to contain such a mapping,
   *     {@code false} is returned. If the iteration completes, {@code true} is returned.
   * @param o object to be compared for equality with this map
   * @return {@code true} if the specified object is equal to this map
   */
  default boolean equalsHelper(Object o) {
    if (o == this) return true;

    if (!(o instanceof Map<?, ?> m)) {
      return false;
    }
    if (m.size() != size()) return false;

    try {
      for (Entry<K, V> e : entrySet()) {
        K key = e.getKey();
        V value = e.getValue();
        if (value == null) {
          if (!(m.get(key) == null && m.containsKey(key))) return false;
        } else {
          if (!value.equals(m.get(key))) return false;
        }
      }
    } catch (ClassCastException | NullPointerException unused) {
      return false;
    }

    return true;
  }

  /**
   * Returns the hash code value for this map. The hash code of a map is defined to be the sum of
   * the hash codes of each entry in the map's {@code entrySet()} view. This ensures that {@code
   * m1.equals(m2)} implies that {@code m1.hashCode()==m2.hashCode()} for any two maps {@code m1}
   * and {@code m2}, as required by the general contract of {@link Object#hashCode}.
   *
   * @implSpec This implementation iterates over {@code entrySet()}, calling {@link Entry#hashCode
   *     hashCode()} on each element (entry) in the set, and adding up the results.
   * @return the hash code value for this map
   * @see Entry#hashCode()
   * @see Object#equals(Object)
   * @see Set#equals(Object)
   */
  default int hashCodeHelper() {
    int h = 0;
    for (Entry<K, V> entry : entrySet()) h += entry.hashCode();
    return h;
  }

  /**
   * Returns a string representation of this map. The string representation consists of a list of
   * key-value mappings in the order returned by the map's {@code entrySet} view's iterator,
   * enclosed in braces ({@code "{}"}). Adjacent mappings are separated by the characters {@code ",
   * "} (comma and space). Each key-value mapping is rendered as the key followed by an equals sign
   * ({@code "="}) followed by the associated value. Keys and values are converted to strings as by
   * {@link String#valueOf(Object)}.
   *
   * @return a string representation of this map
   */
  default String toStringHelper() {
    Iterator<Entry<K, V>> i = entrySet().iterator();
    if (!i.hasNext()) return "{}";

    StringBuilder sb = new StringBuilder();
    sb.append('{');
    for (; ; ) {
      Entry<K, V> e = i.next();
      K key = e.getKey();
      V value = e.getValue();
      sb.append(key == this ? "(this Map)" : key);
      sb.append('=');
      sb.append(value == this ? "(this Map)" : value);
      if (!i.hasNext()) return sb.append('}').toString();
      sb.append(',').append(' ');
    }
  }
}
