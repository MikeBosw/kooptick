import React from "react"

const Wrap: React.FunctionComponent<{
  when: boolean
  wrapper: React.FunctionComponent
}> = ({ when, wrapper, children }) => {
  const Wrapper = wrapper
  if (when) {
    return <Wrapper>{children}</Wrapper>
  } else {
    return <span>{children}</span>
  }
}

export default Wrap
