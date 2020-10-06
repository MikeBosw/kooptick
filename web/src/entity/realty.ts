import Address from "./address"

export default interface Realty {
  readonly id: string
  readonly name: string
  readonly address: Address
}
