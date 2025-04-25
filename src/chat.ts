import { newElement } from './utils';
import './styles/chat.css';
import { fetchUsers } from './ws';
import { User } from './user';
import { events } from './events';

let users: { name: string; color: string }[] = [];

async function preloadUsers(): Promise<void> {
  users = await fetchUsers();
}

export function createChat(container: HTMLElement): void {
  container.classList.add('chat-container');
  const main = newElement('div', '', container, ['main']);

  const userListPanel = newElement('div', '', main, ['user-list-panel']);
  const searchInput = newElement('input', '', userListPanel, [], {
    type: 'text',
    placeholder: 'Search',
  });

  const usersContainer = newElement('div', '', userListPanel);

  events.on('userUpdate', ({ login, isLogined }) => {
    updateUserList(login, isLogined);
  });

  function updateUserList(login: string, isLogined: boolean): void {
    const user = users.find((u) => u.name === login);
    if (user) {
      user.color = isLogined ? 'green' : 'red';
    } else {
      if (isLogined) users.push({ name: login, color: 'green' });
    }
    renderUserList();
  }

  function renderUserList(filter = ''): void {
    usersContainer.replaceChildren();

    const filtered = users
      .filter((user) => user.name !== User.instance?.userName)
      .filter((user) => user.name.toLowerCase().includes(filter.toLowerCase()));

    for (const user of filtered) {
      const userDiv = newElement('div', '', usersContainer, ['user']);
      newElement('span', '●', userDiv, [], {
        style: `color: ${user.color}`,
      });
      newElement('span', ' ' + user.name, userDiv, ['username']);
    }
  }

  searchInput.addEventListener('input', () => {
    renderUserList(searchInput.value);
  });

  void preloadUsers().then(() => {
    renderUserList();
  });

  const chatPanel = newElement('div', '', main, ['chat-panel']);
  const chatHeader = newElement('div', '', chatPanel, ['chat-header']);
  newElement('span', 'Selected: qwer', chatHeader);
  newElement('span', 'Status: Online', chatHeader);

  const chatWindow = newElement('div', '', chatPanel, ['chat-window']);

  const msg1 = newElement(
    'div',
    'This is the beginning of your conversation.',
    chatWindow,
    ['msg-incoming'],
  );

  const chatInputContainer = newElement('div', '', chatPanel, [
    'chat-input-container',
  ]);
  const inputMsg = newElement('input', '', chatInputContainer, [], {
    type: 'text',
    placeholder: 'Type here...',
  });
  const sendBtn = newElement('button', 'Send', chatInputContainer);
  sendBtn.addEventListener('click', () => {
    handleSend();
  });

  inputMsg.addEventListener('keypress', (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  });

  function handleSend(): void {
    const message = inputMsg.value;
    const msgStatus = 'Sent';
    if (message.trim() === '') return;
    inputMsg.value = '';
    msg1.style.display = 'none';
    const msg2 = newElement('div', '', chatWindow, ['msg-outgoing']);
    const now = new Date();
    const formattedTime = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    if (User.instance?.userName)
      newElement('span', `${User.instance.userName} • ${formattedTime}`, msg2);
    newElement('p', message, msg2, ['message-body']);
    newElement('div', msgStatus, msg2, ['msg-status']);

    chatWindow.lastElementChild?.scrollIntoView({ behavior: 'smooth' });
  }
}
