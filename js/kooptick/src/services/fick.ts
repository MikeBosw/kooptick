import fetch from 'isomorphic-fetch'
import { failure, ok, Result } from '../lib/result'
import { RestError } from './rest'

const FICK_URL = `${process.env.GATSBY_FICK_URL}`

export class FickError extends RestError {
  static async from(reply: Response): Promise<FickError> {
    return RestError.from(reply, (message, json) => new FickError(message, json))
  }
}

const normalizedPath = (path: string) => {
  const offsetL = path.startsWith('/') ? 1 : 0
  const offsetR = path.endsWith('/') ? 1 : 0
  return path.substring(offsetL, path.length - offsetR)
}

export class Fick {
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
  ): Promise<Result<any, FickError>> {
    let reply: Response
    try {
      reply = await fetch(`${FICK_URL}/${normalizedPath(path)}/`, {
        method,
        headers,
        body: body && JSON.stringify(body)
      })
    } catch (e) {
      return failure(
        new FickError('An error occurred. Please contact help@kooptick.com.', undefined)
      )
    }
    if (reply.status >= 400) {
      return failure(await FickError.from(reply))
    }
    try {
      return ok(await reply.json())
    } catch (error) {
      return failure(await FickError.from(reply))
    }
  }

  async httpPost(path: string, body: any): Promise<Result<any, FickError>> {
    return Fick.http('POST', path, body, {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.accessToken}`
    })
  }
}
