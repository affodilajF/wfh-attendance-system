import type { INestApplication } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import cookieParser from 'cookie-parser';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { AllExceptionsFilter, ErrorCode } from '@app/common';
import { authMiddleware } from './auth.middleware';

function proxyOptions(target: string) {
  return {
    target,
    changeOrigin: true,
    pathRewrite: (_path: string, req: any) =>
      (req.originalUrl as string).replace(/^\/api/, ''),
    onError: (_err: Error, _req: any, res: any) => {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({
        statusCode: 500,
        code: ErrorCode.INTERNAL_ERROR,
        message: 'Layanan tidak tersedia',
      }));
    },
  };
}

export function configureGateway(app: INestApplication): void {
  app.enableCors({ origin: process.env.CORS_ORIGIN, credentials: true });
  app.use(cookieParser());
  app.useGlobalFilters(new AllExceptionsFilter());

  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/internal') || req.path.startsWith('/api/internal')) {
      return res.status(404).json({ statusCode: 404, code: ErrorCode.NOT_FOUND, message: 'Data tidak ditemukan' });
    }
    next();
  });

  app.use(authMiddleware);

  app.use('/api/auth', createProxyMiddleware(proxyOptions(process.env.IDENTITY_SERVICE_URL!)));
  app.use('/api/employees', createProxyMiddleware(proxyOptions(process.env.IDENTITY_SERVICE_URL!)));
  app.use('/api/attendances', createProxyMiddleware(proxyOptions(process.env.ATTENDANCE_SERVICE_URL!)));
}
