import React from 'react'
import { Services } from '../services/services'
import { Subtract } from 'utility-types'

const NoServices: () => Services | null = () => {
  return null
}

export const ServicesContext: React.Context<Services | null> = React.createContext(NoServices())
export const ServicesProvider = ServicesContext.Provider
export const ServicesConsumer = ServicesContext.Consumer

export interface WithServices {
  readonly services: Services
}

export function withServices<T extends WithServices>(Component: React.ComponentType<T>) {
  return class ServicedComponent extends React.Component<Subtract<T, WithServices>> {
    render() {
      return (
        <ServicesConsumer>
          {services => <Component {...(this.props as T)} services={services} />}
        </ServicesConsumer>
      )
    }
  }
}
