export class RestError extends Error {
  readonly json?: any
  readonly status?: number

  constructor(message: string, json?: any, status?: number) {
    super(message)
    this.json = json
    this.status = status
  }

  static async from<E extends RestError>(
    reply: Response,
    factory: (message: string, json: any) => E
  ): Promise<RestError> {
    let message: string, json: any
    try {
      json = await reply.json()
      message = 'HTTP error ' + reply.status
    } catch (_) {
      try {
        message = await reply.text()
      } catch (error) {
        // we can't even fetch what the error message was?
        console.log(error)
        message = 'An error occurred. Please contact help@kooptick.com.'
      }
    }
    return factory(message, json)
  }
}
