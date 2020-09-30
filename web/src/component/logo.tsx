import React from "react"
import stylez from "../styles/Home.module.css"

const Logo: React.FunctionComponent = () => {
  return (
    <h1 className={stylez.title}>
      <span className={stylez.fun}>
        <span className={stylez.ktblue}>Koop</span>
        <span className={stylez.ktpink}>tick</span>
      </span>
    </h1>
  )
}

export default Logo
