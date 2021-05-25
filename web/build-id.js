const { readFileSync } = require("fs")

const getGitHash = () => {
  const headTxt = readFileSync(`${__dirname}/../.git/head`).toString().trim()
  const headPath = headTxt.replace("ref: ", "")
  return readFileSync(`${__dirname}/../.git/${headPath}`).toString().trim()
}

module.exports = { getGitHash }
