import React from "react"

// This component can have a disastrous impact on the performance of its child component(s) and may
// force an unmount-remount that messes with their scrolling position, or any other
// transient render-dependent state.
const Wrap: React.FunctionComponent<{
  when?: boolean
  wrapper: React.FunctionComponent
}> = ({ when, wrapper, children }) => {
  const Wrapper = wrapper
  if (when !== false) {
    return <Wrapper>{children}</Wrapper>
  } else {
    return <span>{children}</span>
  }
}

export default Wrap
