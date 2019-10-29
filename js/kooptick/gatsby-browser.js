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
import {Spaghetti} from "./src/spaghetti/Spaghetti";
import {SpaghettiProvider} from "./src/containers/Spaghetti";

class Wrapper extends React.Component {
  constructor(props, context) {
    super(props, context);
    this.onSpaghettiChange = this.onSpaghettiChange.bind(this);
    const spaghetti = new Spaghetti(this.onSpaghettiChange);

    const services = new Services(
        new Hasura(),
        new Auth(
            new Hoom(), spaghetti.authState.setUser, spaghetti.authState.clear)
    );

    this.state = {spaghetti, services};
  }

  componentDidMount() {
    this.state.services.init();
  }

  onSpaghettiChange(spaghetti) {
    this.setState({spaghetti: spaghetti})
  }

  render() {
    const {spaghetti, services} = this.state;
    return (
        <SpaghettiProvider value={spaghetti}>
          <ServicesProvider value={services}>
            {this.props.children}
          </ServicesProvider>
        </SpaghettiProvider>
    );
  }
}

export const wrapRootElement = ({element}) => (
    <Wrapper>
      {element}
    </Wrapper>
);
