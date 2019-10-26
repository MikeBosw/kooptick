import {Hoom} from "./hoom";

export interface UserInfo {
  readonly email: string;
  readonly jwtToken: string;
  readonly response: any;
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
    return json;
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
    return {email: 'foo@bar.com', jwtToken: 'asdasd', response: json};
  }

  async signInJwt(): Promise<UserInfo> {
    const reply = await fetch(`${process.env.GATSBY_HOOM_URL}/users/current`, {
      headers: {
        Authorization: `JWT ${localStorage.getItem('token')}`
      }
    });
    const json = await reply.json();
    return {email: 'foo@bar.com', jwtToken: 'asd', response: json};
  }
}