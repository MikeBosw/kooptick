import fetch from 'isomorphic-fetch'

const HOOM_URL = `${process.env.GATSBY_HOOM_URL}`

export class HoomError extends Error {
  readonly json?: any

  constructor(message: string, json: any) {
    super(message)
    this.json = json
  }

  static async from(reply: Response): Promise<HoomError> {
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
    return new HoomError(message, json)
  }
}

const normalizedPath = (path: string) => {
  const offsetL = path.startsWith('/') ? 1 : 0
  const offsetR = path.endsWith('/') ? 1 : 0
  return path.substring(offsetL, path.length - offsetR)
}

export class Hoom {
  private accessToken?: string

  onAuth(accessToken: string) {
    this.accessToken = accessToken
  }

  onSignOut() {
    this.accessToken = undefined
  }

  private static async http(
    method: 'POST' | 'GET',
    path: string,
    body: any,
    headers: any
  ): Promise<any> {
    const reply = await fetch(`${HOOM_URL}/${normalizedPath(path)}/`, {
      method,
      headers,
      body: body && JSON.stringify(body)
    })
    if (reply.status >= 400) {
      throw await HoomError.from(reply)
    }
    return reply.json()
  }

  async httpPostPublic(path: string, body: any): Promise<any> {
    return Hoom.http('POST', path, body, {
      'Content-Type': 'application/json'
    })
  }

  async httpPost(path: string, body: any): Promise<any> {
    return Hoom.http('POST', path, body, {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.accessToken}`
    })
  }

  async httpGet(path: string, accessToken?: string): Promise<any> {
    return Hoom.http('GET', path, undefined, {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken || this.accessToken}`
    })
  }

  resourceUrl(resource: string, resourceId: string) {
    const path = `${resource}/${resourceId}`
    return `${HOOM_URL}/${normalizedPath(path)}/`
  }
}
