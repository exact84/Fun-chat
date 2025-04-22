export class User {
  public static instance: User;
  public userName = '';
  public userPass = '';

  constructor(username: string, password: string) {
    if (User.instance) return User.instance;
    this.userName = username;
    this.userPass = password;
    User.instance = this;
  }

  // public getUsername(): string {
  //   return this.userName;
  // }

  // public getPassword(): string {
  //   return this.userPass;
  // }
}
