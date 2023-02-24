interface HasToString {
  toString: () => string
}

const JsonSafe = {
  stringify: <T extends HasToString | undefined | null>(o: T): string => {
    if (o === undefined || o === null) {
      return JSON.stringify(o)
    }
    try {
      return JSON.stringify(o)
    } catch (e) {
      return o.toString()
    }
  },

  /** Returns the object as a JSON string, or undefined if JSON serialization was not possible. */
  stringifyIfPossible: <T extends HasToString | undefined | null>(o: T): string | undefined => {
    if (o === undefined || o === null) {
      return JSON.stringify(o)
    }
    try {
      return JSON.stringify(o)
    } catch (e) {
      return undefined
    }
  },
}

export default JsonSafe
