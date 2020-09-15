import React from 'react'
import { Spaghetti } from '../spaghetti/Spaghetti'
import { Subtract } from 'utility-types'

const NoSpaghetti: () => Spaghetti | null = () => {
  return null
}

export const SpaghettiContext: React.Context<Spaghetti | null> = React.createContext(NoSpaghetti())
export const SpaghettiProvider = SpaghettiContext.Provider
export const SpaghettiConsumer = SpaghettiContext.Consumer

export interface WithSpaghetti {
  readonly spaghetti: Spaghetti
}

export function withSpaghetti<T extends WithSpaghetti>(Component: React.ComponentType<T>) {
  return class SpaghettiComponent extends React.Component<Subtract<T, WithSpaghetti>> {
    render() {
      return (
        <SpaghettiConsumer>
          {spaghetti => <Component {...(this.props as T)} spaghetti={spaghetti} />}
        </SpaghettiConsumer>
      )
    }
  }
}
