import { entityMetaFactory } from "../../entity/entity"
import { ActivityCompositeMeta } from "../../entity/activity-composite"
import { toSentenceCase } from "../../lib/text/text"

function atMostChars(name: string, chars = 32) {
  if (name.length <= chars) {
    return name
  }
  return `${name.substring(0, chars - 3)}...`
}

const ActivityCompositeRenderMeta = entityMetaFactory(() =>
  ActivityCompositeMeta.builder()
    .withRender("name", (name, { realty: { name: realtyName } }) => {
      return atMostChars(`${toSentenceCase(name)} at ${atMostChars(realtyName)}`, 64)
    })
    .withRender("realty", ({ name }) => {
      return atMostChars(name)
    })
    .build()
)

export default ActivityCompositeRenderMeta
