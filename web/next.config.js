const { getGitHash } = require("./build-id")

// eslint-disable-next-line no-undef
module.exports = {
  // Target must be serverless to work with next-on-netlify
  target: "serverless",
  generateBuildId: () => getGitHash(),
  env: {
    NEXT_PUBLIC_BUILD_ID: getGitHash(),
  },
}
