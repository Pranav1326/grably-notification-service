import type { Context } from 'hono';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: any;
  timestamp: string;
}

export function successResponse<T>(
  c: Context,
  data: T,
  message?: string,
  status: number = 200
) {
  return c.json<ApiResponse<T>>(
    {
      success: true,
      message,
      data,
      timestamp: new Date().toISOString(),
    },
    status
  );
}

export function errorResponse(
  c: Context,
  message: string,
  error?: any,
  status: number = 500
) {
  return c.json<ApiResponse>(
    {
      success: false,
      message,
      error: process.env.NODE_ENV === 'development' ? error : undefined,
      timestamp: new Date().toISOString(),
    },
    status
  );
}
