import React from "react";
import 'normalize.css'
import 'prismjs/themes/prism-okaidia.css'
import './font_title.css'
import './font_primary.css'
import {Spaghetti} from "./src/services/spaghetti";
import {SpaghettiProvider} from "./src/containers/Spaghetti";
import {Auth} from "./src/services/auth";
import {Hasura} from "./src/services/hasura";
import {Hoom} from "./src/services/hoom";

const spaghetti = new Spaghetti(new Hasura(), new Auth(new Hoom()));

export const wrapRootElement = ({element}) => (
    <SpaghettiProvider value={spaghetti}>
      {element}
    </SpaghettiProvider>
);
