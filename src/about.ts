import { newElement } from './utils';

export function createAbout(container: HTMLElement): void {
  newElement('h1', 'About', container);
  newElement('p', 'This is the about page.', container);
}
