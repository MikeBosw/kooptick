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
      message = await reply.text()
    } catch (error) {
      // we can't even fetch what the error message was?
      console.error('unable to read text from HTTP response:', error)
      message = 'An error occurred. Please contact help@kooptick.com.'
    }
    try {
      json = (message && JSON.parse(message)) || undefined
    } catch (error) {
      console.log('unable to parse JSON from HTTP response; treating as text:', error)
    }
    return factory(message, json)
  }
}
