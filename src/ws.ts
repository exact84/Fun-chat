import { generateId } from './utils';
import type { AuthResult, LoginRequest, LogoutRequest } from './types';
import { User } from './user';
import { ErrorObserver } from './observer';
import { events } from './events';
import {
  isChangeUserListMessage,
  isServerResponse,
  isUserListResponse,
} from './ckecks';

// eslint-disable-next-line unicorn/no-null
const SERVER_NULL = null;

export let ws = new WebSocket('ws://localhost:4000');
let isAuthPending = false;

export function ensureWebSocketOpen(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (ws.readyState === WebSocket.OPEN) {
      resolve();
    } else {
      ws.addEventListener(
        'open',
        () => {
          resolve();
        },
        { once: true },
      );
      setTimeout(() => {
        reject(new Error('WebSocket not opened'));
      }, 5000);
    }
  });
}

export function waitForWebSocket(): Promise<void> {
  return new Promise((resolve) => {
    if (ws.readyState === WebSocket.OPEN) {
      resolve();
    } else {
      ws.addEventListener(
        'open',
        () => {
          resolve();
        },
        { once: true },
      );
    }
  });
}

export async function Relogin(): Promise<void> {
  await waitForWebSocket();
  if (User.instance)
    try {
      await authenticate(User.instance.userName, User.instance.userPass);
    } catch (error) {
      console.error('Autologin Error:', error);
    }
}

export async function authenticate(
  login: string,
  password: string,
): Promise<AuthResult> {
  if (ws.readyState !== WebSocket.OPEN) {
    throw new Error('WebSocket not open');
  }
  if (isAuthPending) {
    throw new Error('Request in progress');
  }

  isAuthPending = true;
  const id = generateId();
  const request: LoginRequest = {
    id,
    type: 'USER_LOGIN',
    payload: {
      user: { login, password },
    },
  };

  return new Promise((resolve, reject) => {
    const handler = (event: MessageEvent): void => {
      try {
        let rawData: string;
        if (typeof event.data === 'string') {
          rawData = event.data;
        } else {
          throw new TypeError('Wrong message type');
        }

        let parsedData: unknown;
        try {
          parsedData = JSON.parse(rawData);
        } catch {
          throw new Error('Parse error');
        }

        if (!isServerResponse(parsedData)) {
          throw new Error('Некорректный формат ответа сервера');
        }

        if (parsedData.id === id) {
          ws.removeEventListener('message', handler);
          isAuthPending = false;
          if (parsedData.type === 'USER_LOGIN') {
            resolve({
              type: 'USER_LOGIN',
              isLogined: parsedData.payload.user.isLogined,
            });
          } else if (parsedData.type === 'ERROR') {
            resolve({
              type: 'ERROR',
              isLogined: undefined,
              error: parsedData.payload.error,
            });
          }
        }
      } catch (error) {
        ws.removeEventListener('message', handler);
        isAuthPending = false;
        reject(error instanceof Error ? error : new Error('Unexpected error'));
      }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify(request));
  });
}

export async function logout(
  login: string,
  password: string,
): Promise<AuthResult> {
  if (ws.readyState !== WebSocket.OPEN) {
    throw new Error('WebSocket не подключён');
  }
  if (isAuthPending) {
    throw new Error('Запрос уже выполняется');
  }

  isAuthPending = true;
  const id = generateId();
  const request: LogoutRequest = {
    id,
    type: 'USER_LOGOUT',
    payload: {
      user: { login, password },
    },
  };

  return new Promise((resolve, reject) => {
    const handler = (event: MessageEvent): void => {
      try {
        let rawData: string;
        if (typeof event.data === 'string') {
          rawData = event.data;
        } else if (event.data instanceof ArrayBuffer) {
          rawData = new TextDecoder().decode(new Uint8Array(event.data));
        } else {
          throw new TypeError('Неподдерживаемый формат данных');
        }

        let parsedData: unknown;
        try {
          parsedData = JSON.parse(rawData);
        } catch {
          throw new Error('Ошибка парсинга JSON');
        }

        if (!isServerResponse(parsedData)) {
          throw new Error('Некорректный формат ответа сервера');
        }

        if (parsedData.id === id) {
          ws.removeEventListener('message', handler);
          isAuthPending = false;
          if (parsedData.type === 'USER_LOGOUT') {
            resolve({
              type: 'USER_LOGOUT',
              isLogined: parsedData.payload.user.isLogined,
            });
          } else if (parsedData.type === 'ERROR') {
            resolve({
              type: 'ERROR',
              isLogined: undefined,
              error: parsedData.payload.error,
            });
          }
        }
      } catch (error) {
        ws.removeEventListener('message', handler);
        isAuthPending = false;
        reject(
          error instanceof Error ? error : new Error('Неизвестная ошибка'),
        );
      }
    };

    ws.addEventListener('message', handler);
    ws.send(JSON.stringify(request));
  });
}

export async function fetchUsers(): Promise<{ name: string; color: string }[]> {
  const idActive = generateId();
  const idInactive = generateId();

  const activeRequest = JSON.stringify({
    id: idActive,
    type: 'USER_ACTIVE',
    payload: SERVER_NULL,
  });
  const inactiveRequest = JSON.stringify({
    id: idInactive,
    type: 'USER_INACTIVE',
    payload: SERVER_NULL,
  });

  await ensureWebSocketOpen();

  return new Promise((resolve, reject) => {
    const users: { name: string; color: string }[] = [];

    const handler = (event: MessageEvent): void => {
      try {
        let rawData: string;
        if (typeof event.data === 'string') {
          rawData = event.data;
        } else {
          throw new TypeError('Wrong data format');
        }

        let parsedData: unknown;
        try {
          parsedData = JSON.parse(rawData);
        } catch {
          console.log('Error JSON parsing');
        }

        if (!isUserListResponse(parsedData)) {
          return;
        }

        if ('type' in parsedData && parsedData.type === 'ERROR') {
          throw new Error(`ERROR server response`);
        }

        for (const user of parsedData.payload.users) {
          users.push({
            name: user.login,
            color: parsedData.type === 'USER_ACTIVE' ? 'green' : 'red',
          });
        }

        if (parsedData.type === 'USER_INACTIVE') {
          ws.removeEventListener('message', handler);
          resolve(users);
        }
      } catch (error) {
        ws.removeEventListener('message', handler);
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    };

    ws.addEventListener('message', handler);
    ws.send(activeRequest);
    ws.send(inactiveRequest);
  });
}

ws.addEventListener('open', () => {
  console.log('Connected to server');
});

ws.addEventListener('message', (event) => {
  try {
    if (typeof event.data !== 'string') {
      console.warn('Unexpected non-string message');
      return;
    }

    const data: unknown = JSON.parse(event.data);
    if (isChangeUserListMessage(data)) {
      events.emit('userUpdate', {
        login: data.payload.user.login,
        isLogined: data.type === 'USER_EXTERNAL_LOGIN',
      });
    }
  } catch (error) {
    console.error('Error during processing message:', error);
  }
});

function reconnectWebSocket(): void {
  ErrorObserver.getInstance().notify('Disconnected from server');
  setTimeout(() => {
    ws = new WebSocket('ws://localhost:4000');
    ws.addEventListener('open', () => {
      console.log('✅ WebSocket переподключен');
      ErrorObserver.getInstance().notify('');
    });
    ws.addEventListener('close', reconnectWebSocket);
  }, 1000);
}

ws.addEventListener('close', reconnectWebSocket);

ws.addEventListener('error', (error) => {
  console.error('WebSocket error:', error);
});
