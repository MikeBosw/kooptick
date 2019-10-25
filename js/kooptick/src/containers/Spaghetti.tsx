import React from 'react';
import {Spaghetti} from "../services/spaghetti";

const NoSpaghetti: () => Spaghetti | null = () => {
  return null;
};

export const SpaghettiContext: React.Context<Spaghetti | null> = React.createContext(NoSpaghetti());

export const SpaghettiProvider = SpaghettiContext.Provider;

export const SpaghettiConsumer = SpaghettiContext.Consumer;