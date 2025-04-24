import { routerGlobal } from './router';
import type { AuthResult } from './types';
import { newElement } from './utils';
import { authenticate } from './ws';
import './styles/login.css';
import { User } from './user';

const ERR_MSG1 = 'Name must starts with letter and contain 4 char at least. ';
const ERR_MSG2 =
  'Password must include letter and digits and contain 6 char at least.';

export function createLogin(container: HTMLElement): void {
  console.log('createLogin', User.instance);
  container.classList.add('login-container');
  const loginContainer = newElement('h1', '', container, []);
  newElement('label', 'UserName:', loginContainer, ['label-input'], {
    for: 'username',
  });
  const inputName = newElement('input', '', loginContainer, ['login-input'], {
    id: 'username',
  });
  const labelPass = newElement(
    'label',
    'Password:',
    loginContainer,
    ['label-input'],
    {
      for: 'password',
    },
  );
  const inputPass = newElement('input', '', labelPass, ['login-input'], {
    id: 'password',
    type: 'password',
  });
  const btnLogin = newElement('button', 'Log In', loginContainer, [
    'button-login',
  ]);
  const divError = newElement('div', '', loginContainer, ['error-msg']);

  async function handleLogin(): Promise<void> {
    let result: AuthResult | undefined = undefined;
    const userName = inputName.value.trim() ?? '';
    const userPass = inputPass.value.trim() ?? '';
    divError.textContent = '';
    if (userName.length < 4 || !/^[a-zA-Zа-яА-Я]/.test(userName)) {
      divError.classList.add('visible');
      divError.textContent = ERR_MSG1;
    }
    const hasLetter = /[a-zA-Zа-яА-Я]/.test(userPass);
    const hasDigit = /\d/.test(userPass);
    if (userPass.length < 6 || !hasLetter || !hasDigit) {
      divError.classList.add('visible');
      divError.textContent = divError.textContent + ERR_MSG2;
    }
    if (!divError.textContent) {
      divError.classList.remove('visible');
      try {
        result = await authenticate(userName, userPass);
      } catch (error) {
        divError.textContent =
          error instanceof Error ? error.message : 'Auth error';
      }
    }
    if (result) {
      console.log('result:', result);
      if (result.type === 'USER_LOGIN' && result.isLogined) {
        new User(userName, userPass);
        if (routerGlobal.appRouter) routerGlobal.appRouter.navigate('/chat');
      } else {
        divError.classList.add('visible');
        divError.textContent = 'Invalid login data';
      }
    }
  }

  btnLogin.addEventListener('click', (): void => {
    void handleLogin();
  });

  inputPass.addEventListener('keypress', (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      void handleLogin();
    }
  });
}
