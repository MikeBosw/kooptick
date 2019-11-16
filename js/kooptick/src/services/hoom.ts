import fetch from 'isomorphic-fetch'
import { failure, ok, Result } from '../lib/result'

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

  onAuthRefresh(accessToken: string) {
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
  ): Promise<Result<any, HoomError>> {
    const reply = await fetch(`${HOOM_URL}/${normalizedPath(path)}/`, {
      method,
      headers,
      body: body && JSON.stringify(body)
    })
    if (reply.status >= 400) {
      return failure(await HoomError.from(reply))
    }
    try {
      return ok(await reply.json())
    } catch (error) {
      return failure(await HoomError.from(reply))
    }
  }

  async httpPostPublic(path: string, body: any): Promise<Result<any, HoomError>> {
    return Hoom.http('POST', path, body, {
      'Content-Type': 'application/json'
    })
  }

  async httpPost(path: string, body: any): Promise<Result<any, HoomError>> {
    return Hoom.http('POST', path, body, {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.accessToken}`
    })
  }

  async httpGet(path: string, accessToken?: string): Promise<Result<any, HoomError>> {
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
