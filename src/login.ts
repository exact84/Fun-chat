import { newElement } from './utils';

export function createLogin(container: HTMLElement): void {
  newElement('h1', 'Login', container);
  newElement('p', 'This is the login page.', container);
}
