import fetch from 'isomorphic-fetch'
import { failure, ok, Result } from '../lib/result'
import { RestError } from './rest'

const HOOM_URL = `${process.env.GATSBY_HOOM_URL}`

export class HoomError extends RestError {
  static async from(reply: Response): Promise<HoomError> {
    return RestError.from(reply, (message, json) => new HoomError(message, json, reply.status))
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
    method: 'POST' | 'GET' | 'PATCH' | 'DELETE',
    path: string,
    body: any,
    headers: any
  ): Promise<Result<any, HoomError>> {
    let reply: Response
    try {
      reply = await fetch(`${HOOM_URL}/${normalizedPath(path)}/`, {
        method,
        headers,
        body: body && JSON.stringify(body)
      })
    } catch (e) {
      console.error(`HTTP fetch failed for ${normalizedPath(path)}:`, e)
      return failure(new HoomError('An error occurred. Please contact help@kooptick.com.'))
    }
    if (reply.status >= 400) {
      return failure(await HoomError.from(reply))
    }
    try {
      const text = await reply.text()
      return ok((text && text.trim() && JSON.parse(text)) || undefined)
    } catch (error) {
      console.error(`HTTP fetch succeeded, but could not get JSON from response:`, error)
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

  async httpPatch(path: string, body: any): Promise<Result<any, HoomError>> {
    return Hoom.http('PATCH', path, body, {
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

  async httpDelete(path: string, accessToken?: string): Promise<Result<any, HoomError>> {
    return Hoom.http('DELETE', path, undefined, {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken || this.accessToken}`
    })
  }
}
