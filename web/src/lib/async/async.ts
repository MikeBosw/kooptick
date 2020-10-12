// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toAsync<T extends (...args: any[]) => any>(
  func: T
): (...funcArgs: Parameters<T>) => Promise<ReturnType<T>> {
  // Return a new function that tracks how long the original took
  return async (...args: Parameters<T>): Promise<ReturnType<T>> => {
    return func(...args)
  }
}
