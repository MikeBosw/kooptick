export type Result<T, E extends Error> = Ok<T, E> | Failure<T, E>

export type AsyncResult<T, E extends Error> = Promise<Result<T, E>>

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

  ifOk(fn: (v: T) => any): Result<T, E> {
    fn(this.value)
    return this
  }

  ifFailure(fn: (e: E) => any): Result<T, E> {
    return this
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

  ifOk(fn: (v: T) => any): Result<T, E> {
    return this
  }

  ifFailure(fn: (e: E) => any): Result<T, E> {
    fn(this.error)
    return this
  }
}

export const ok = <T, E extends Error>(value: T) => new Ok(value)

export const failure = <T, E extends Error>(error: E) => new Failure(error)
