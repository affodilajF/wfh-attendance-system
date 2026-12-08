import 'dotenv/config';

import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { AllExceptionsFilter, ErrorCode } from '@app/common';
import { AppModule } from './app.module';
import { authMiddleware } from './auth.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false });

  app.enableCors({ origin: process.env.CORS_ORIGIN, credentials: true });
  app.use(cookieParser());
  app.useGlobalFilters(new AllExceptionsFilter());

  app.use((req: { path: string; }, res: { status: (arg0: number) => { (): any; new(): any; json: { (arg0: { statusCode: number; code: string; message: string; }): any; new(): any; }; }; }, next: () => void) => {
    if (req.path.startsWith('/internal') || req.path.startsWith('/api/internal')) {
      return res.status(404).json({ statusCode: 404, code: ErrorCode.NOT_FOUND, message: 'Data tidak ditemukan' });
    }
    next();
  });

  app.use(authMiddleware);

  const identity = process.env.IDENTITY_SERVICE_URL!;
  const attendance = process.env.ATTENDANCE_SERVICE_URL!;

  const proxyOptions = (target: string) => ({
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
  });

  app.use('/api/auth', createProxyMiddleware(proxyOptions(identity)));
  app.use('/api/employees', createProxyMiddleware(proxyOptions(identity)));
  app.use('/api/attendances', createProxyMiddleware(proxyOptions(attendance)));

  await app.listen(3000);
}
bootstrap();
