import React from "react"

const EmptyShell: React.FunctionComponent = ({ children }) => <span>{children}</span>

const Wrap: React.FunctionComponent<{
  when?: boolean
  Wrapper: React.FunctionComponent
}> = ({ when, Wrapper, children }) => {
  const Shell = when ? Wrapper : EmptyShell
  return <Shell>{children}</Shell>
}

export default Wrap
