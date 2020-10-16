export type LeftOrRight =
  | { left: boolean; right?: undefined }
  | { right: boolean; left?: undefined }
  | { left?: undefined; right?: undefined }
