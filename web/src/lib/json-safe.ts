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
}

export default JsonSafe
