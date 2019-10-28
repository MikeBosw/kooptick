import {Hasura} from "./hasura";
import {Auth} from "./auth";

/**
 * Global, stateless context for the entire app.
 */
export class Services {
  hasura: Hasura;
  auth: Auth;

  constructor(hasura: Hasura, auth: Auth) {
    this.hasura = hasura;
    this.auth = auth;
  }

  init() {
    this.auth.init();
  }
}
