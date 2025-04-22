// Интерфейсы для запросов и ответов
export interface User {
  login: string;
  password: string;
}

export interface LoginRequest {
  id: string;
  type: 'USER_LOGIN';
  payload: {
    user: User;
  };
}

export interface LoginResponse {
  id: string;
  type: 'USER_LOGIN';
  payload: {
    user: {
      login: string;
      isLogined: boolean;
    };
  };
}
export interface LogoutRequest {
  id: string;
  type: 'USER_LOGOUT';
  payload: {
    user: User;
  };
}
export interface LogoutResponse {
  id: string;
  type: 'USER_LOGOUT';
  payload: {
    user: {
      login: string;
      isLogined: boolean;
    };
  };
}
export interface ErrorResponse {
  id: string;
  type: 'ERROR';
  payload: {
    error: string;
  };
}

export interface AuthResult {
  type: 'USER_LOGIN' | 'USER_LOGOUT' | 'ERROR';
  isLogined?: boolean;
  error?: string;
}

export type ServerResponse = LoginResponse | LogoutResponse | ErrorResponse;
