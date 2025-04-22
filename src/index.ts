import './styles/global.css';
import { newElement } from './utils';
import Router from './router';
import { routerGlobal } from './router';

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
  const tochatBtn = newElement('button', 'Chat', nav, ['nav-btn']);
  const toAboutBtn = newElement('button', 'About', nav, ['nav-btn']);
  const logOutBtn = newElement('button', 'Log out', nav, ['nav-btn']);
  tochatBtn.disabled = true;
  toAboutBtn.disabled = true;
  logOutBtn.disabled = true;

  const contentContainer = newElement('div', '', container, [
    'content-container',
  ]);

  const router = new Router(contentContainer);
  routerGlobal.appRouter = router;

  tochatBtn.addEventListener('click', () => {
    tochatBtn.classList.add('active');
    toAboutBtn.classList.remove('active');
    router.navigate('/chat');
  });

  toAboutBtn.addEventListener('click', () => {
    toAboutBtn.classList.add('active');
    tochatBtn.classList.remove('active');
    router.navigate('/about');
  });

  logOutBtn.addEventListener('click', () => {
    tochatBtn.classList.remove('active');
    toAboutBtn.classList.remove('active');
    router.navigate('/login');
  });

  if (globalThis.location.pathname === '/about') {
    toAboutBtn.classList.add('active');
  } else {
    tochatBtn.classList.add('active');
  }
}
