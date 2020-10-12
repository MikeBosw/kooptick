declare global {
  interface Array<T> {
    first: () => T | undefined
  }
  interface ReadonlyArray<T> {
    first: () => T | undefined
  }
}

const Arrays = {
  extend: (): void => {
    if (!Array.prototype.first) {
      Array.prototype.first = function <T>(this: T[]): T | undefined {
        return this.length > 0 ? this[0] : undefined
      }
    }
  },
}

export default Arrays
