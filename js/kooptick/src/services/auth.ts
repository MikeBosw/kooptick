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
    const reply = await fetch('http://localhost:8001/api/v1/users/current', {
      headers: {
        Authorization: `JWT ${localStorage.getItem('token')}`
      }
    });
    const json = await reply.json();
    return {email: 'foo@bar.com', jwtToken: 'asdasd', response: json};
  }

  async signIn(email: string, password: string): Promise<UserInfo> {
    const reply = await fetch('http://localhost:8001/token-auth/', {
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
}