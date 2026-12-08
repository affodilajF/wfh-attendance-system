import { NextFunction, Request, Response } from 'express';
import * as jwt from 'jsonwebtoken';
import { ErrorCode } from '@app/common';

function unauthorized(res: Response) {
  return res.status(401).json({
    statusCode: 401,
    code: ErrorCode.UNAUTHORIZED,
    message: 'Sesi login berakhir, silakan login kembali',
  });
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  if (!req.path.startsWith('/api/')) return next();

  delete req.headers['x-user-id'];
  delete req.headers['x-user-role'];

  if (req.method === 'POST' && req.path === '/api/auth/login') return next();

  const token = req.cookies?.token;
  if (!token) return unauthorized(res);

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as {
      sub: string;
      role: string;
    };
    req.headers['x-user-id'] = payload.sub;
    req.headers['x-user-role'] = payload.role;
    next();
  } catch {
    return unauthorized(res);
  }
}
