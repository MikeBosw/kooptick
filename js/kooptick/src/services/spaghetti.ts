import {Hoom} from "./hoom";
import {Hasura} from "./hasura";

/**
 * Global context for the entire app.
 *
 * So named because it's the component that puts us most at risk of spaghetti code.
 */
export class Spaghetti {
  hoom: Hoom;
  hasura: Hasura;
}
