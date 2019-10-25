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

// onClientEntry() must be included for any imports above to be triggered,
// even if it is empty!
export const onClientEntry = () => {
    // Load Roboto font to support Material Design
    const pathRoboto =
        'https://fonts.googleapis.com/css?family=Roboto:300,400,500';
    const linkRoboto = document.createElement('link');
    linkRoboto.setAttribute('rel', 'stylesheet');
    linkRoboto.setAttribute('href', pathRoboto);
    document.head.appendChild(linkRoboto);

    // Load Material Icons
    const pathIcons = 'https://fonts.googleapis.com/icon?family=Material+Icons';
    const linkIcons = document.createElement('link');
    linkIcons.setAttribute('rel', 'stylesheet');
    linkIcons.setAttribute('href', pathIcons);
    document.head.appendChild(linkIcons);
};