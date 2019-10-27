import React from "react";
import 'normalize.css'
import 'prismjs/themes/prism-okaidia.css'
import './font_title.css'
import './font_primary.css'
import {Services} from "./src/services/services";
import {ServicesProvider} from "./src/containers/Serviced";
import {Auth} from "./src/services/auth";
import {Hasura} from "./src/services/hasura";
import {Hoom} from "./src/services/hoom";

const spaghetti = new Services(new Hasura(), new Auth(new Hoom()));

export const wrapRootElement = ({element}) => (
    <ServicesProvider value={spaghetti}>
      {element}
    </ServicesProvider>
);
