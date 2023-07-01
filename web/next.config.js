const { getGitHash, getGitPullTimeMs } = require("./build-id")

// eslint-disable-next-line no-undef
module.exports = {
  generateBuildId: () => process.env.COMMIT_REF || getGitHash(),
  env: {
    NEXT_PUBLIC_BUILD_ID: process.env.COMMIT_REF || getGitHash(),
    NEXT_PUBLIC_BUILD_PULL_MS: process.env.LAST_GIT_PULL_MS || getGitPullTimeMs(),
  },
}
