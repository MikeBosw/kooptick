import moment from "moment"
import { logger } from "../logging/logging"
import { ifPlural } from "../text/text"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toAsync<T extends (...args: any[]) => any>(
  func: T
): (...funcArgs: Parameters<T>) => Promise<ReturnType<T>> {
  // Return a new function that tracks how long the original took
  return async (...args: Parameters<T>): Promise<ReturnType<T>> => {
    return func(...args)
  }
}

export async function sleep(ms: number) {
  await new Promise<void>((resolve) => setTimeout(resolve, ms))
}

export type ChunkedLoopOptions<V> = {
  readonly chunkMillisGiveOrTake: number
  readonly pauseMillis: number
  readonly loopEffect: {
    readonly overallEffect: string
    readonly perItemEffect: (item: V) => string
  }
  readonly isCancelledFn: () => boolean
  readonly shouldLog: boolean
}

// Maps a relatively expensive function across a potentially large list in such a way as to avoid
//  blocking the render loop. A pause is inserted, as necessary, between processing of one item and
//  processing of the next. This pause allows the browser's UI thread to remain responsive. Useful
//  for doing work that would otherwise risk freezing the page. The expensive function should avoid
//  taking more than chunkMillisGiveOrTake to run, since pauses can only be inserted *between*
//  function executions. Lazy cancellation is supported.
export const chunkedLoop = <V>(
  overallEffectName: string,
  perItemEffectName: (item: V) => string,
  isCancelledFn: () => boolean,
  shouldLog = false,
  chunkMillisGiveOrTake = 60,
  pauseMillis = 60
): ChunkedLoopOptions<V> => ({
    pauseMillis,
    loopEffect: { overallEffect: overallEffectName, perItemEffect: perItemEffectName },
    isCancelledFn,
    shouldLog,
    chunkMillisGiveOrTake,
  })

export const forEachInMap = async <K, V>(
  items: ReadonlyMap<K, V>,
  options: ChunkedLoopOptions<[K, V]>,
  callback: (value: V, key: K, index: number) => Promise<void>
): Promise<void> => {
  const entries = Array.from(items.entries())
  await forEachInArray(entries, options, ([k, v], index) => callback(v, k, index).then())
}

export const forEachInArray = async <V>(
  items: ReadonlyArray<V>,
  {
    chunkMillisGiveOrTake,
    loopEffect: { overallEffect: generalDesc, perItemEffect: specificDesc },
    pauseMillis,
    isCancelledFn,
    shouldLog,
  }: ChunkedLoopOptions<V>,
  callback: (value: V, index: number) => Promise<void>
): Promise<void> => {
  const delayBetweenCycle = Math.max(0, pauseMillis)
  if (items.length === 0) {
    return
  }
  const loopStart = moment()
  let chunkStart = moment()
  let minDuration = Number.MAX_VALUE
  let maxDuration = Number.MIN_VALUE
  let chunks = 1
  const beginNewCycle = () => {
    const cycleDuration = moment().diff(chunkStart)
    chunkStart = moment()
    minDuration = Math.min(minDuration, cycleDuration)
    maxDuration = Math.max(maxDuration, cycleDuration)
    chunks += 1
  }
  for (let i = 0; i < items.length; i++) {
    if (moment().diff(chunkStart) >= chunkMillisGiveOrTake && delayBetweenCycle > 0) {
      beginNewCycle()
      if (isCancelledFn()) {
        console.log(`IncrementalLoop[${specificDesc(items[i])}]: cancelling`)
        break
      }
      await sleep(delayBetweenCycle)
    }
    if (isCancelledFn()) {
      console.log(`IncrementalLoop[${specificDesc(items[i])}]: cancelling`)
      break
    }
    shouldLog &&
      logger(`mid-${generalDesc}`)
        .atMostOnceEvery(3000)
        .log(
          `IncrementalLoop[${generalDesc}]: ran ${chunks} chunk${ifPlural(
            chunks,
            "s",
            ""
          )} of work at ${Math.round(
            moment().diff(loopStart) / chunks
          )}ms per chunk (avg), min ${Math.round(minDuration)}ms, max ${Math.round(maxDuration)}ms`
        )
    const value = items[i]
    await callback(value, i)
  }
  if (isCancelledFn()) {
    console.log(`IncrementalLoop[${generalDesc}]: cancelled`)
    return
  }
  const totalMs = moment().diff(loopStart)
  shouldLog &&
    logger(`end-${generalDesc}`)
      .atMostOnceEvery(5000)
      .log(
        `IncrementalLoop[${generalDesc}]: ran all ${chunks} chunk${ifPlural(
          chunks,
          "s",
          ""
        )} of work at ${Math.round(totalMs / chunks)}ms per chunk (avg), min ${Math.round(
          minDuration
        )}ms, max ${Math.round(maxDuration)}ms, total ${Math.round(totalMs)}ms`
      )
}
