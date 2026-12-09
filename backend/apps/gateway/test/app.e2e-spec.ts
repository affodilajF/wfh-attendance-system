import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { createServer, Server } from 'http';
import * as jwt from 'jsonwebtoken';
import { AddressInfo } from 'net';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureGateway } from '../src/gateway.setup';

const validToken = () => jwt.sign({ sub: 'user-1', role: 'EMPLOYEE' }, process.env.JWT_SECRET!);

describe('Gateway (e2e)', () => {
  let app: INestApplication;
  let identity: Server;

  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    identity = createServer((req, res) => {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({
        url: req.url,
        userId: req.headers['x-user-id'] ?? null,
        role: req.headers['x-user-role'] ?? null,
      }));
    });
    await new Promise<void>((resolve) => identity.listen(0, '127.0.0.1', () => resolve()));
    process.env.IDENTITY_SERVICE_URL = `http://127.0.0.1:${(identity.address() as AddressInfo).port}`;

    app = await NestFactory.create(AppModule, { bodyParser: false, logger: false });
    configureGateway(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await new Promise<void>((resolve) => identity.close(() => resolve()));
  });

  describe('blokir endpoint internal', () => {
    it('GET /internal/employees/batchGet dari luar', async () => {
      const res = await http().get('/internal/employees/batchGet');
      expect(res.status).toBe(404);
      expect(res.body.code).toBe('NOT_FOUND');
    });

    it('GET /api/internal/employees/batchGet dari luar', async () => {
      const res = await http().get('/api/internal/employees/batchGet');
      expect(res.status).toBe(404);
      expect(res.body.code).toBe('NOT_FOUND');
    });
  });

  describe('autentikasi', () => {
    it('GET /api/employees tanpa cookie', async () => {
      const res = await http().get('/api/employees');
      expect(res.status).toBe(401);
      expect(res.body.code).toBe('UNAUTHORIZED');
    });

    it('GET /api/employees dengan token yang ditandatangani secret lain', async () => {
      const token = jwt.sign({ sub: 'user-1', role: 'HRD' }, 'secret-lain');
      const res = await http().get('/api/employees').set('Cookie', `token=${token}`);
      expect(res.status).toBe(401);
    });

    it('GET /api/employees dengan token kedaluwarsa', async () => {
      const expired = jwt.sign(
        { sub: 'user-1', role: 'EMPLOYEE', exp: Math.floor(Date.now() / 1000) - 60 },
        process.env.JWT_SECRET!,
      );
      const res = await http().get('/api/employees').set('Cookie', `token=${expired}`);
      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Sesi login berakhir, silakan login kembali');
    });
  });

  describe('forwarding ke service', () => {
    it('POST /api/auth/login tanpa cookie', async () => {
      const res = await http().post('/api/auth/login').send({});
      expect(res.status).toBe(200);
      expect(res.body.url).toBe('/auth/login');
    });

    it('GET /api/employees dengan token valid dan header palsu', async () => {
      const res = await http()
        .get('/api/employees')
        .set('Cookie', `token=${validToken()}`)
        .set('x-user-id', 'pemalsu')
        .set('x-user-role', 'HRD');
      expect(res.status).toBe(200);
      expect(res.body.url).toBe('/employees');
      expect(res.body.userId).toBe('user-1');
      expect(res.body.role).toBe('EMPLOYEE');
    });

    it('GET /api/attendances saat attendance service mati', async () => {
      jest.spyOn(console, 'error').mockImplementation(() => undefined);
      const res = await http()
        .get('/api/attendances')
        .set('Cookie', `token=${validToken()}`);
      expect(res.status).toBe(500);
      expect(res.body.message).toBe('Layanan tidak tersedia');
    });
  });
});
