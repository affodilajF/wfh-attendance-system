import type { AxiosError } from 'axios';

export interface ApiError {
  statusCode: number;
  code: string;
  message: string;
  errors?: { field: string; message: string }[];
}

const NETWORK_ERROR: ApiError = {
  statusCode: 0,
  code: 'NETWORK_ERROR',
  message: 'Koneksi bermasalah. Coba lagi.',
};

export function toApiError(err: unknown): ApiError {
  const axiosErr = err as AxiosError<Partial<ApiError>>;
  if (!axiosErr.response) return NETWORK_ERROR;

  const data = axiosErr.response.data ?? {};
  return {
    statusCode: axiosErr.response.status,
    code: data.code ?? 'UNKNOWN',
    message: data.message ?? 'Terjadi kesalahan pada server',
    errors: data.errors,
  };
}
