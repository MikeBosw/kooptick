import React from 'react';
import {Services} from "../services/services";

const NoServices: () => Services | null = () => {
  return null;
};


export const ServicesContext: React.Context<Services | null> = React.createContext(NoServices());

export const ServicesProvider = ServicesContext.Provider;

export const ServicesConsumer = ServicesContext.Consumer;


export function serviced<Props extends { services: Services },
    R = Omit<Props, 'services'>>(
    Component: React.ComponentClass
): React.FunctionComponent<R> {
  return function BoundComponent(props: R) {
    return (
        <ServicesConsumer>
          {value => <Component {...props} services={value}/>}
        </ServicesConsumer>
    );
  };
}

export interface WithServices {
  readonly services: Services;
}