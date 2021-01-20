export default interface Invoice {
  readonly id: string
  readonly archived: boolean
  readonly deleted: boolean
  readonly name: string
  readonly date: number
}
