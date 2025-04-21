import { newElement } from './utils';

export function createChat(container: HTMLElement): void {
  newElement('h1', 'Chat', container);
  newElement('p', 'This is the chat page.', container);
}
