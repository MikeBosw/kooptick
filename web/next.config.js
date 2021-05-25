const nextBuildId = require("next-build-id")

// eslint-disable-next-line no-undef
module.exports = {
  // Target must be serverless to work with next-on-netlify
  target: "serverless",
  generateBuildId: () => nextBuildId({ dir: __dirname }),
}
