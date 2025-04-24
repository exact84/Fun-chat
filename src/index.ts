import './styles/global.css';
import { newElement } from './utils';
import Router from './router';
import { routerGlobal } from './router';
import { logout, Relogin } from './ws';
import type { AuthResult } from './types';
import { User } from './user';
import rsslogo from './assets/rss-logo.svg';
import { State } from './state';
import { ErrorObserver } from './observer';

document.addEventListener('DOMContentLoaded', initApp);

export default function initApp(): void {
  User.restoreInstance();
  console.log('initApp:', User.instance);

  if (User.instance) void Relogin();

  const body = document.body;

  const container = newElement('div', '', body, ['app-container']);

  const nav = newElement(
    'nav',
    'Ещё не готово.\nПодождите пожалуйста.',
    container,
    ['nav'],
    { 'white-space': 'pre-line' },
  );
  newElement('div', 'Fun chat', nav, ['title']);
  // const toChatBtn = newElement('button', 'Chat', nav, ['nav-btn']);
  const toAboutBtn = newElement('button', 'About', nav, ['nav-btn']);
  toAboutBtn.classList.remove('active');
  const logOutBtn = newElement('button', 'Log out', nav, ['nav-btn']);
  // logOutBtn.disabled = User.instance ? false : true;
  const spanError = newElement('span', '', nav, ['error-msg']);
  const errorObserver = ErrorObserver.getInstance();
  errorObserver.subscribe((message) => {
    spanError.textContent = message;
    spanError.style.visibility = message ? 'visible' : 'hidden';
  });

  const loginnedUser = newElement('div', '', container, ['loginned-user']);
  if (User.instance)
    loginnedUser.textContent = `Logined as: ${User.instance.userName}`;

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
  if (
    User.instance &&
    (globalThis.location.pathname === '/login' ||
      globalThis.location.pathname === '/')
  ) {
    router.navigate('/chat');
  }

  toAboutBtn.addEventListener('click', () => {
    toAboutBtn.classList.add('active');
    router.navigate('/about');
  });

  logOutBtn.addEventListener('click', () => {
    toAboutBtn.classList.remove('active');
    void handleLogout();
    router.navigate('/login');
  });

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
      console.log('before logout', User.instance);
      if (!User.instance) {
        console.log('(Console)User not logined');
        User.clearInstance();
        router.navigate('/login');
        throw new Error('User not logined');
      }
      const { userName, userPass } = User.instance;
      console.log({ userName, userPass });
      result = await logout(userName, userPass);
      console.log('Logout result:', result);
      User.clearInstance();

      if (result.type === 'USER_LOGOUT') {
        console.log('Logout successful');
        spanError.style.visibility = 'hidden';
        new State(false);
        routerGlobal.appRouter?.navigate('/login');
        // return;
      } else {
        console.log('Logout result.type === ERROR');
        spanError.style.visibility = 'visible';
        spanError.textContent = result.error ?? 'Logout error';
        routerGlobal.appRouter?.navigate('/login');
      }
    } catch (error) {
      spanError.style.visibility = 'visible';
      // User.clearInstance();
      console.error('Logout error:', error);
      spanError.textContent =
        error instanceof Error ? error.message : 'Auth error';
      routerGlobal.appRouter?.navigate('/login');
    }
  }
}
