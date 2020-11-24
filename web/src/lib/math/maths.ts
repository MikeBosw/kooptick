import { abs, evaluate, parse } from "mathjs"

const Maths = {
  evaluate,
  abs,
  parse,
}

export default Maths

export const parseMathError = (
  err: string,
  expression: string
): { badCharIndex: number | undefined; humanFriendlyError: string } => {
  let badCharIndex: number | undefined = undefined
  if (err.startsWith("property name") || err.startsWith("no access")) {
    return { badCharIndex, humanFriendlyError: "cannot have a dot (\".\") there" }
  }
  const errUpToParens = err.substring(0, err.indexOf("(") < 0 ? undefined : err.indexOf("("))
  if (err.startsWith("syntax error in part")) {
    return {
      badCharIndex,
      humanFriendlyError: `${errUpToParens
        .substring("syntax error in part".length)
        .trim()} is not a valid character`,
    }
  }
  if (errUpToParens.length !== err.length) {
    const msgInsideParens = err.substring(errUpToParens.length + 1, err.length - 1)
    if (msgInsideParens.toLowerCase().startsWith("char")) {
      badCharIndex = Number.parseInt(msgInsideParens.split(" ")[1]) - 1
      const wrongValue = expression[badCharIndex]
      if (
        err.toLowerCase().startsWith("value expected") ||
        err.toLowerCase().startsWith("unexpected operator")
      ) {
        if (badCharIndex === 0) {
          return {
            badCharIndex,
            humanFriendlyError: `a formula cannot start with "${wrongValue}"`,
          }
        }
        return { badCharIndex, humanFriendlyError: `cannot have a "${wrongValue}" there` }
      }
    }
  }
  if (errUpToParens.toLowerCase().startsWith("unexpected part")) {
    const wrongValue = errUpToParens
      .substring(0, err.length - 1)
      .toLowerCase()
      .replace("unexpected part", "")
    return { badCharIndex, humanFriendlyError: `cannot have a ${wrongValue} there` }
  }
  return {
    badCharIndex,
    humanFriendlyError: errUpToParens
      .replace("undefined symbol", "there's no such variable:")
      .replace("value expected", "")
      .replace("unexpected end of expression", "a formula cannot end that way")
      .trim(),
  }
}

export const FORBIDDEN_FORMULA_CHAR = /[^a-zA-Z_.+\-*/ 0-9()]/
