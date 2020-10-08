export type PartialKeyMap<T, V> = Partial<KeyMap<T, V>>

export type KeyMap<T, V> = KeyMapImpl<T, keyof T, V>

type KeyMapImpl<T, K extends keyof T, V> = { [k in K]: V }
