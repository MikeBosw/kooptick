declare global {
  interface Array<T> {
    first: () => T | undefined
    sortStable: (comparator: (a: T, b: T) => number) => Array<T>
  }
  interface ReadonlyArray<T> {
    first: () => T | undefined
    sortStable: (comparator: (a: T, b: T) => number) => ReadonlyArray<T>
  }
}

function stableSort<T>(array: ReadonlyArray<T>, comparator: (a: T, b: T) => number) {
  const stabilizedThis = array.map((el, index) => [el, index] as [T, number])
  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0])
    if (order !== 0) return order
    return a[1] - b[1]
  })
  return stabilizedThis.map((el) => el[0])
}

const Arrays = {
  extend: (): void => {
    if (!Array.prototype.first) {
      Array.prototype.first = function <T>(this: T[]): T | undefined {
        return this.length > 0 ? this[0] : undefined
      }
    }
    if (!Array.prototype.sortStable) {
      Array.prototype.sortStable = function <T>(this: T[], comparator: (a: T, b: T) => number) {
        return stableSort(this.concat([]), comparator)
      }
    }
  },
}

export default Arrays
