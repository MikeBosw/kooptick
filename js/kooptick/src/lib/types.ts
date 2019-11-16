export type Result<T, E extends Error> = Ok<T, E> | Failure<T, E>

export class Ok<T, E extends Error> {
  readonly value: T

  constructor(value: T) {
    this.value = value
  }

  map<U>(fn: (value: T) => U): Result<U, E> {
    return new Ok(fn(this.value))
  }

  isOk() {
    return true
  }

  isFailure() {
    return false
  }

  orElseThrow(): T {
    return this.value
  }
}

export class Failure<T, E extends Error> {
  readonly error: E

  constructor(error: E) {
    this.error = error
  }

  isOk() {
    return false
  }

  isFailure() {
    return true
  }

  map<U>(_: (value: T) => U): Result<U, E> {
    return new Failure(this.error)
  }

  orElseThrow(): T {
    throw this.error
  }
}

export const ok = <T, E extends Error>(value: T) => new Ok(value)

export const failure = <T, E extends Error>(error: E) => new Failure(error)
