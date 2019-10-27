import {Hoom} from "./hoom";

export interface UserInfo {
  readonly email: string;
  readonly first_name: string;
  readonly gender: string;
  readonly last_name: string;
  readonly phone_number: string;
  readonly username: string;
}

export class Auth {
  constructor(hoom: Hoom) {
  }

  async signUp(email: string, password: string): Promise<UserInfo> {
    const reply = await fetch(`${process.env.GATSBY_HOOM_URL}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({username: email, password})
    });
    const json = await reply.json();
    localStorage.setItem('token', json.token);
    return json.user;
  }

  async signIn(email: string, password: string): Promise<UserInfo> {
    const reply = await fetch(`${process.env.GATSBY_HOOM_URL}/token-auth/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({username: email, password}),
    });
    const json = await reply.json();
    localStorage.setItem('token', json.token);
    return json.user;
  }

  async signInJwt(): Promise<UserInfo> {
    const reply = await fetch(`${process.env.GATSBY_HOOM_URL}/users/current`, {
      headers: {
        Authorization: `JWT ${localStorage.getItem('token')}`
      }
    });
    const json = await reply.json();
    return json.user;
  }

  signOut() {
    // TODO: figure out how to propagate this everywhere cleanly.
    localStorage.removeItem('token')
  }
}