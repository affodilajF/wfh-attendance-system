import { ErrorCode } from '@/lib/error-codes';
import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

export interface ApiHandlers {
  onUnauthorized?: () => void;
  onForbidden?: (message: string) => void;
}

const handlers: ApiHandlers = {};

export function setApiHandlers(next: ApiHandlers) {
  Object.assign(handlers, next);
}

const AUTH_PROBES = ['/auth/login', '/auth/me'];

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    const url: string = err.config?.url ?? '';

    if (status === 401 && !AUTH_PROBES.includes(url)) {
      handlers.onUnauthorized?.();
    }

    if (status === 403 && err.response?.data?.code === ErrorCode.FORBIDDEN) {
      handlers.onForbidden?.(err.response.data.message ?? 'Anda tidak memiliki akses');
    }
    return Promise.reject(err);
  },
);
