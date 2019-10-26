import {Hoom} from "./hoom";

export interface UserInfo {
  readonly email: string;
  readonly jwtToken: string;
}

export class Auth {
  constructor(hoom: Hoom) {
  }

  async signUp(email: string, password: string): Promise<UserInfo> {
    await fetch('http://localhost:8001/core/current_user/', {
      headers: {
        Authorization: `JWT ${localStorage.getItem('token')}`
      }
    })
    return {email: 'foo@bar.com', jwtToken: 'asdasd'}
  }

  async signIn(email: string, password: string): Promise<UserInfo> {
    return {email: 'foo@bar.com', jwtToken: 'asdasd'}
  }
}