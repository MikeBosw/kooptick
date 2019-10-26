import {Hasura} from "./hasura";
import {Auth} from "./auth";

/**
 * Global context for the entire app.
 *
 * So named because it's the component that puts us most at risk of spaghetti code.
 */
export class Spaghetti {
  hasura: Hasura;
  auth: Auth;

  constructor(hasura: Hasura, auth: Auth) {
    this.hasura = hasura;
    this.auth = auth;
  }
}
