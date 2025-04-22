import './styles/global.css';
import { newElement } from './utils';
import Router from './router';
import { routerGlobal } from './router';
import { logout } from './ws';
import type { AuthResult } from './types';
import { User } from './user';
import rsslogo from './assets/rss-logo.svg';

document.addEventListener('DOMContentLoaded', initApp);

export default function initApp(): void {
  const body = document.body;

  const container = newElement('div', '', body, ['app-container']);

  const nav = newElement(
    'nav',
    'Ещё не готово. Подождите пожалуйста.',
    container,
    ['nav'],
  );
  // const toChatBtn = newElement('button', 'Chat', nav, ['nav-btn']);
  const toAboutBtn = newElement('button', 'About', nav, ['nav-btn']);
  const logOutBtn = newElement('button', 'Log out', nav, ['nav-btn']);
  const spanError = newElement('span', '', nav, ['error-msg']);
  toAboutBtn.classList.remove('active');
  // toChatBtn.disabled = true;
  // toAboutBtn.disabled = true;
  // logOutBtn.disabled = true;

  const contentContainer = newElement('div', '', container, [
    'content-container',
  ]);

  // Footer
  const footer = newElement('div', '', container, ['footer']);
  const spanAuthor = newElement('span', '', footer, ['footer-text']);
  newElement('span', 'Trukhlyayev Alexey', spanAuthor, ['author-name']);
  newElement('a', 'Github: exact84', spanAuthor, ['footer-link'], {
    href: 'https://github.com/exact84',
    target: '_blank',
  });
  const spanImage = newElement('span', '', footer, ['footer-logo']);
  newElement('img', '', spanImage, ['logo-img'], {
    src: rsslogo,
    alt: 'Rolling Scopes School',
  });
  newElement('span', 'Rolling Scopes School 2025', footer, ['footer-text']);

  const router = new Router(contentContainer);
  routerGlobal.appRouter = router;

  toAboutBtn.addEventListener('click', () => {
    toAboutBtn.classList.add('active');
    router.navigate('/about');
  });

  logOutBtn.addEventListener('click', () => {
    toAboutBtn.classList.remove('active');
    void handleLogout();
    console.log("router.navigate('/login')");
    router.navigate('/login');
  });

  if (globalThis.location.pathname === '/about') {
    toAboutBtn.classList.add('active');
  } else {
    toAboutBtn.classList.remove('active');
  }

  globalThis.addEventListener('popstate', () => {
    if (globalThis.location.pathname === '/about') {
      toAboutBtn.classList.add('active');
    } else {
      toAboutBtn.classList.remove('active');
    }
  });

  async function handleLogout(): Promise<void> {
    // spanError.style.visibility = 'hidden';
    // spanError.textContent = '';
    let result: AuthResult | undefined = undefined;
    try {
      if (!User.instance) {
        throw new Error('User not logined');
      }
      const { userName, userPass } = User.instance;
      result = await logout(userName, userPass);

      if (result.type === 'USER_LOGOUT' && result.isLogined) {
        console.log('Logout successful');
        routerGlobal.appRouter?.navigate('/login');
      } else {
        spanError.style.visibility = 'visible';
        spanError.textContent = result.error ?? 'Auth error';
      }
    } catch (error) {
      spanError.style.visibility = 'visible';
      spanError.textContent =
        error instanceof Error ? error.message : 'Auth error';
    }
  }
}
