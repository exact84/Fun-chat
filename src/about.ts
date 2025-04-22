import { newElement } from './utils';
import './styles/about.css';

const ABOUT_TEXT =
  'This application that allows you to communicate with your friends and family in real-time.';
const ABOUT_TEXT2 = 'It was developed according to an educational assignment.';

export function createAbout(container: HTMLElement): void {
  container.classList.add('about-container');
  newElement('h1', 'About', container, ['about-title']);
  newElement('p', ABOUT_TEXT, container, ['about-text']);
  newElement('p', ABOUT_TEXT2, container, ['about-text']);
  newElement('a', 'Fun Chat', container, ['about-link'], {
    href: 'https://github.com/rolling-scopes-school/tasks/blob/master/stage2/tasks/fun-chat/README.md',
    target: '_blank',
  });
  newElement('p', 'Version: 1.0.0', container, ['about-version']);
  newElement('p', 'Author: Trukhlyayev Alexey', container, ['about-author']);
  newElement('a', 'Github: exact84', container, ['about-link'], {
    href: 'https://github.com/exact84',
    target: '_blank',
  });
  const divBack = newElement('div', '', container, ['back-container']);
  const backButton = newElement('button', 'Back', divBack, ['back-button']);

  backButton.addEventListener('click', () => {
    history.back();
  });
}
