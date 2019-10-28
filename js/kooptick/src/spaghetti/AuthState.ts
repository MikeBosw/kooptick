import {UserInfo} from "../services/auth";

export class AuthState {
  userInfo?: UserInfo;
  private readonly onChange: () => void;

  constructor(onChange: () => void) {
    this.setUser = this.setUser.bind(this);
    this.clear = this.clear.bind(this);
    this.onChange = onChange;
  }

  setUser(userInfo: UserInfo) {
    this.userInfo = userInfo;
    this.onChange();
  }

  clear() {
    this.userInfo = undefined;
    this.onChange();
  }
}
