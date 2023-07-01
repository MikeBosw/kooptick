const { readFileSync, statSync } = require("fs")

const getGitHeadPath = () => {
  const headTxt = readFileSync(`${__dirname}/../.git/HEAD`).toString().trim()
  const headPathRel = headTxt.replace("ref: ", "")
  return `${__dirname}/../.git/${headPathRel}`
}

const getGitHash = () => {
  return readFileSync(getGitHeadPath()).toString().trim()
}

const getGitPullTimeMs = () => {
  Math.round(statSync(getGitHeadPath())["mtimeMs"])
}

module.exports = { getGitHash, getGitPullTimeMs }
