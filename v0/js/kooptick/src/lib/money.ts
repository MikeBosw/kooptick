export const toDollarFriendly: (n: number) => string = (n: number) => {
  const s = String(Math.round(n * 100) / 100.0)
  const hasDot = s.indexOf('.') >= 0
  const pre = s.substring(0, hasDot ? s.indexOf('.') : s.length) || ''
  const post = (hasDot && s.substring(s.indexOf('.') + 1)) || ''
  return `${pre.padStart(1, '0')}.${post.padEnd(2, '0')}`
}
