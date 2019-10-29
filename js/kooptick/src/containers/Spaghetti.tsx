import React from 'react';
import {Spaghetti} from "../spaghetti/Spaghetti";

const NoSpaghetti: () => Spaghetti | null = () => {
  return null;
};

export const SpaghettiContext: React.Context<Spaghetti | null> = React.createContext(NoSpaghetti());
export const SpaghettiProvider = SpaghettiContext.Provider;
export const SpaghettiConsumer = SpaghettiContext.Consumer;

export interface WithSpaghetti {
  readonly spaghetti: Spaghetti;
}

export function withSpaghetti<Props extends { spaghetti: Spaghetti },
    R = Omit<Props, 'spaghetti'>>(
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
