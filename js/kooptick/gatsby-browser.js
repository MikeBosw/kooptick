import React from "react";
import 'normalize.css'
import 'typeface-domine'
import 'typeface-montserrat'
import 'prismjs/themes/prism-okaidia.css'
import {Spaghetti} from "./src/services/spaghetti";
import {SpaghettiProvider} from "./src/containers/Spaghetti";

const spaghetti = new Spaghetti();

export const wrapRootElement = ({element}) => (
    <SpaghettiProvider value={spaghetti}>
      {element}
    </SpaghettiProvider>
);
