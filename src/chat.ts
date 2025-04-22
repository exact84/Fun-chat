import { newElement } from './utils';
import rsslogo from './assets/rss-logo.svg';
import './styles/chat.css';

export function createChat(container: HTMLElement): void {
  container.classList.add('chat-container');

  const main = newElement('div', '', container, ['main']);

  const userListPanel = newElement('div', '', main, ['user-list-panel']);
  newElement('input', '', userListPanel, [], {
    type: 'text',
    placeholder: 'Search',
  });

  const users = [
    { name: 'qwer', color: 'green' },
    { name: 'exal', color: 'red' },
    { name: 'exact84@gmail.com', color: 'red' },
  ];
  for (const user of users) {
    const userDiv = newElement('div', '', userListPanel, ['user']);
    // const indicator =
    newElement('span', '●', userDiv, [], {
      style: `color: ${user.color}`,
    });
    newElement('span', ' ' + user.name, userDiv);
  }

  const chatPanel = newElement('div', '', main, ['chat-panel']);
  const chatHeader = newElement('div', '', chatPanel, ['chat-header']);
  newElement('span', 'Selected: qwer', chatHeader);
  newElement('span', 'Status: Online', chatHeader);

  const chatWindow = newElement('div', '', chatPanel, ['chat-window']);

  // Пример
  const msg1 = newElement('div', '', chatWindow, ['msg-incoming']);
  newElement('span', 'qwer • 11:55:40 PM', msg1);
  newElement('p', 'sadad', msg1);

  const msg2 = newElement('div', '', chatWindow, ['msg-outgoing']);
  newElement('span', 'Алексей • 11:57:07 PM', msg2);
  newElement('p', 'dsgdfgaSDASD', msg2);

  const chatInputContainer = newElement('div', '', chatPanel, [
    'chat-input-container',
  ]);
  const inputMsg = newElement('input', '', chatInputContainer, [], {
    type: 'text',
    placeholder: 'Type a message...',
  });
  const sendBtn = newElement('button', 'Send', chatInputContainer);
  sendBtn.addEventListener('click', () => {
    const message = inputMsg.value;
    console.log(message);
  });

  // Footer
  const footer = newElement('div', '', container, ['footer']);
  newElement('span', '2025 © Exact84', footer);
  const spanImage = newElement('span', '', footer);
  newElement('img', '', spanImage, ['logo-img'], {
    src: rsslogo,
    alt: 'Rolling Scopes School',
  });
  newElement('span', 'GitHub', footer);
}
