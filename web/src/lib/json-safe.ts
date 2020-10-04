interface HasToString {
  toString: () => string
}

const JsonSafe = {
  stringify: <T extends HasToString>(o: T): string => {
    try {
      return JSON.stringify(o)
    } catch (e) {
      return o.toString()
    }
  },
}

export default JsonSafe
