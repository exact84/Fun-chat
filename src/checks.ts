import type { ServerResponse } from './types';

interface changeUserListMessage {
  type: 'USER_EXTERNAL_LOGIN' | 'USER_EXTERNAL_LOGOUT';
  payload: {
    user: {
      login: string;
    };
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isChangeUserListMessage(
  obj: unknown,
): obj is changeUserListMessage {
  if (!isObject(obj)) return false;

  if (
    typeof obj.type !== 'string' ||
    (obj.type !== 'USER_EXTERNAL_LOGIN' && obj.type !== 'USER_EXTERNAL_LOGOUT')
  )
    return false;

  const payload = obj.payload;
  if (!isObject(payload)) return false;

  const user = payload.user;
  if (!isObject(user)) return false;

  if (typeof user.login !== 'string') return false;

  return true;
}

export function isUserListResponse(data: unknown): data is ServerResponseUsers {
  if (typeof data !== 'object' || data === null) return false;

  if (!('id' in data) || typeof data.id !== 'string') return false;
  if (!('type' in data) || typeof data.type !== 'string') return false;
  if (data.type !== 'USER_ACTIVE' && data.type !== 'USER_INACTIVE')
    return false;

  if (
    !('payload' in data) ||
    typeof data.payload !== 'object' ||
    data.payload === null
  )
    return false;
  if (!('users' in data.payload) || !Array.isArray(data.payload.users))
    return false;

  return data.payload.users.every(
    (user: UserInfo) =>
      typeof user === 'object' &&
      user !== null &&
      'login' in user &&
      typeof user.login === 'string',
  );
}

export function isServerResponse(data: unknown): data is ServerResponse {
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

export interface UserInfo {
  login: string;
}

export interface ServerResponseUsers {
  id: string;
  type: 'USER_ACTIVE' | 'USER_INACTIVE' | 'ERROR';
  payload: {
    users: UserInfo[];
  };
}
