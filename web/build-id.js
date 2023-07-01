const { readFileSync, statSync } = require("fs")

const getGitHash = () => {
  const headTxt = readFileSync(`${__dirname}/../.git/HEAD`).toString().trim()
  const headPathRel = headTxt.replace("ref: ", "")
  return readFileSync(`${__dirname}/../.git/${headPathRel}`).toString().trim()
}

const getGitPullTimeMs = () => {
  const headTxt = readFileSync(`${__dirname}/../.git/HEAD`).toString().trim()
  const headPathRel = headTxt.replace("ref: ", "")
  return Math.round(statSync(`${__dirname}/../.git/HEAD`)["mtimeMs"])
}

module.exports = { getGitHash, getGitPullTimeMs }
