export default interface Address {
  readonly concise: string
  readonly details: {
    readonly zip: string
    readonly city: string
    readonly state: string
    readonly country: string
    readonly address1: string
    readonly address2: string
  }
}
