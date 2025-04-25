export class User {
  public static instance: User | undefined;
  public userName = '';
  public userPass = '';

  constructor(username: string, password: string) {
    if (User.instance) return User.instance;
    this.userName = username;
    this.userPass = password;
    User.instance = this;
    sessionStorage.setItem('userName', username);
    sessionStorage.setItem('userPass', password);
  }
  public static restoreInstance(): void {
    const username = sessionStorage.getItem('userName');
    const password = sessionStorage.getItem('userPass');
    if (username && password) User.instance = new User(username, password);
  }

  public static clearInstance(): void {
    sessionStorage.removeItem('userName');
    sessionStorage.removeItem('userPass');
    User.instance = undefined;
  }
}
