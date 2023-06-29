export type PartialKeyMap<T, V> = Partial<KeyMap<T, V>>

export type KeyMap<T, V> = KeyMapImpl<T, keyof T, V>

type KeyMapImpl<T, K extends keyof T, V> = { [k in K]: V }

interface Specializing<TypeName> {
  _type?: TypeName
}

export type Special<T, TypeName> = T & Specializing<TypeName>
