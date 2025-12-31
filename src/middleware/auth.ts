import type { Context, Next } from 'hono';
import { verify } from 'jsonwebtoken';
import { env } from '../config/env';
import { errorResponse } from '../utils/helpers/responseFormatter';

export interface JWTPayload {
  userId: string;
  email: string;
  iat: number;
  exp: number;
}

export async function authMiddleware(c: Context, next: Next) {
  try {
    const authHeader = c.req.header('Authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(c, 'No token provided', undefined, 401);
    }

    const token = authHeader.substring(7);

    try {
      const decoded = verify(token, env.JWT_SECRET) as JWTPayload;
      c.set('user', decoded);
      await next();
    } catch (error) {
      return errorResponse(c, 'Invalid or expired token', error, 401);
    }
  } catch (error) {
    return errorResponse(c, 'Authentication failed', error, 401);
  }
}
