export type LeftOrRight =
  | { left: boolean; right?: undefined }
  | { right: boolean; left?: undefined }
  | { left?: undefined; right?: undefined }

export type LeftOrRightOrSpread =
  | (LeftOrRight & { spread?: undefined })
  | {
      spread: boolean
      left?: undefined
      right?: undefined
    }
