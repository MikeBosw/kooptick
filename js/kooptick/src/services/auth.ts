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
  private readonly onAuth: (userInfo: UserInfo) => void;
  private readonly onSignOut: () => void;

  constructor(hoom: Hoom, onAuth: (userInfo: UserInfo) => void, onSignOut: () => void) {
    this.onAuth = onAuth;
    this.onSignOut = onSignOut;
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
    localStorage.setItem('userInfo', JSON.stringify(json.user));
    localStorage.setItem('token', json.token);
    this.onAuth(json.user);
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
    localStorage.setItem('userInfo', JSON.stringify(json.user));
    localStorage.setItem('token', json.token);
    this.onAuth(json.user);
    return json.user;
  }

  async signInJwt(): Promise<UserInfo> {
    const reply = await fetch(`${process.env.GATSBY_HOOM_URL}/users/current`, {
      headers: {
        Authorization: `JWT ${localStorage.getItem('token')}`
      }
    });
    const json = await reply.json();
    localStorage.setItem('userInfo', JSON.stringify(json.user));
    this.onAuth(json.user);
    return json.user;
  }

  async signOut(): Promise<void> {
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
    this.onSignOut();
  }

  init() {
    const userInfoStr = localStorage.getItem('userInfo');
    if (!userInfoStr) {
      return;
    }
    this.onAuth(JSON.parse(userInfoStr));
  }
}