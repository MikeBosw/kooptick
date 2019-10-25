import React from 'react';
import {Spaghetti} from "../services/spaghetti";

const NoSpaghetti: () => Spaghetti | null = () => {
  return null;
};


export const SpaghettiContext: React.Context<Spaghetti | null> = React.createContext(NoSpaghetti());

export const SpaghettiProvider = SpaghettiContext.Provider;

export const SpaghettiConsumer = SpaghettiContext.Consumer;

type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;


export function withSpaghetti<P extends { spaghetti: Spaghetti },
    R = Omit<P, 'spaghetti'>>(
    Component: React.ComponentClass
): React.FunctionComponent<R> {
  return function BoundComponent(props: R) {
    return (
        <SpaghettiConsumer>
          {value => <Component {...props} spaghetti={value}/>}
        </SpaghettiConsumer>
    );
  };
}
