import { generateId } from './utils';
import type {
  AuthResult,
  LoginRequest,
  LogoutRequest,
  ServerResponse,
} from './types';
import { State } from './state';
import { User } from './user';
import { ErrorObserver } from './observer';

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
        reject(new Error('WebSocket долго не открывается'));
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
      console.log('Автологин успешен!');
    } catch (error) {
      console.error('Ошибка автологина:', error);
      // router.navigate('/login');
    }
}

function isServerResponse(data: unknown): data is ServerResponse {
  if (typeof data !== 'object' || data === null) return false;

  if (!('id' in data) || !('type' in data) || !('payload' in data))
    return false;
  if (typeof data.id !== 'string' || typeof data.type !== 'string')
    return false;
  if (typeof data.payload !== 'object' || data.payload === null) return false;

  if (data.type === 'USER_LOGIN' || data.type === 'USER_LOGOUT') {
    if (!('user' in data.payload)) return false;
    if (typeof data.payload.user !== 'object' || data.payload.user === null)
      return false;
    if (!('login' in data.payload.user) || !('isLogined' in data.payload.user))
      return false;
    return (
      typeof data.payload.user.login === 'string' &&
      typeof data.payload.user.isLogined === 'boolean'
    );
  } else if (data.type === 'ERROR') {
    if (!('error' in data.payload)) return false;
    return typeof data.payload.error === 'string';
  }

  return false;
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
            new State(parsedData.payload.user.isLogined);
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
    // await ensureWebSocketOpen();
    console.log('Перед отправкой:', request);
    ws.send(JSON.stringify(request));
  });
}

export async function logout(
  login: string,
  password: string,
): Promise<AuthResult> {
  console.log('WS state:', ws.readyState);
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
      console.log(event.data);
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
    // await ensureWebSocketOpen();
    console.log('Перед отправкой:', request);
    ws.send(JSON.stringify(request));
  });
}

ws.addEventListener('open', () => {
  console.log('Connected to server');
});

ws.addEventListener('message', (event) => {
  console.log('onMessage:', event.data);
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
