import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AllExceptionsFilter, createValidationPipe } from '@app/common';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma.service';

const PASSWORD = 'Karyawan123';
const EMPLOYEE_ID = '11111111-1111-4111-8111-111111111111';
const HRD_ID = '33333333-3333-4333-8333-333333333333';
const TARGET_ID = '22222222-2222-4222-8222-222222222222';
const EMPLOYEE = { id: EMPLOYEE_ID, email: 'budi@perusahaan.com', role: 'EMPLOYEE' };

describe('Identity Access - Auth (e2e)', () => {
  let app: INestApplication;
  const user = { findUnique: jest.fn(), update: jest.fn() };

  const http = () => request(app.getHttpServer());
  const storedUser = async (overrides: object = {}) => ({
    ...EMPLOYEE,
    passwordHash: await bcrypt.hash(PASSWORD, 4),
    ...overrides,
  });

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue({ user })
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(createValidationPipe());
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    user.findUnique.mockReset();
    user.update.mockReset();
  });

  describe('POST /auth/login', () => {
    const login = (body: object) => http().post('/auth/login').send(body);

    it('login tanpa body', async () => {
      const res = await login({});
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
    });

    it('login dengan format email salah', async () => {
      const res = await login({ email: 'bukan-email', password: PASSWORD });
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
      expect(JSON.stringify(res.body)).toContain('Format email tidak valid');
    });

    it('login dengan email tidak terdaftar atau password salah', async () => {
      user.findUnique.mockResolvedValueOnce(null);
      const unknown = await login({ email: 'tidakada@perusahaan.com', password: PASSWORD });

      user.findUnique.mockResolvedValueOnce(await storedUser());
      const wrong = await login({ email: EMPLOYEE.email, password: 'salah-banget' });

      expect(unknown.status).toBe(401);
      expect(wrong.status).toBe(401);
      expect(unknown.body.code).toBe('INVALID_CREDENTIALS');
      expect(unknown.body.message).toBe('Email atau password salah');
      expect(wrong.body).toEqual(unknown.body);
    });

    it('login berhasil', async () => {
      user.findUnique.mockResolvedValueOnce(await storedUser());
      const res = await login({ email: EMPLOYEE.email, password: PASSWORD });
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual(EMPLOYEE);
      expect(res.headers['set-cookie']).toEqual(
        expect.arrayContaining([expect.stringMatching(/^token=/)]),
      );
    });
  });

  describe('PATCH /auth/password (ganti password sendiri)', () => {
    const headers = { 'x-user-id': EMPLOYEE_ID };

    it('ganti password dengan password baru kurang dari 8 karakter', async () => {
      const res = await http()
        .patch('/auth/password')
        .set(headers)
        .send({ currentPassword: PASSWORD, newPassword: 'pendek' });
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
    });

    it('ganti password dengan password lama salah', async () => {
      user.findUnique.mockResolvedValueOnce(await storedUser());
      const res = await http()
        .patch('/auth/password')
        .set(headers)
        .send({ currentPassword: 'salah-banget', newPassword: 'PasswordBaru1' });
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('WRONG_CURRENT_PASSWORD');
    });

    it('ganti password dengan password baru sama dengan lama', async () => {
      user.findUnique.mockResolvedValueOnce(await storedUser());
      const res = await http()
        .patch('/auth/password')
        .set(headers)
        .send({ currentPassword: PASSWORD, newPassword: PASSWORD });
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('SAME_PASSWORD');
    });

    it('ganti password berhasil', async () => {
      user.findUnique.mockResolvedValueOnce(await storedUser());
      user.update.mockResolvedValueOnce({});
      const res = await http()
        .patch('/auth/password')
        .set(headers)
        .send({ currentPassword: PASSWORD, newPassword: 'PasswordBaru1' });
      expect(res.status).toBe(204);
      expect(user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: EMPLOYEE_ID },
          data: expect.objectContaining({ updatedBy: EMPLOYEE_ID, passwordHash: expect.any(String) }),
        }),
      );
    });
  });

  describe('PATCH /auth/users/:id/password (reset oleh HRD)', () => {
    const hrd = { 'x-user-id': HRD_ID, 'x-user-role': 'HRD' };
    const employeeHeaders = { 'x-user-id': EMPLOYEE_ID, 'x-user-role': 'EMPLOYEE' };

    it('reset password oleh EMPLOYEE', async () => {
      const res = await http()
        .patch(`/auth/users/${TARGET_ID}/password`)
        .set(employeeHeaders)
        .send({ newPassword: 'PasswordBaru1' });
      expect(res.status).toBe(403);
      expect(res.body.code).toBe('FORBIDDEN');
    });

    it('reset password dengan password terlalu pendek', async () => {
      const res = await http()
        .patch(`/auth/users/${TARGET_ID}/password`)
        .set(hrd)
        .send({ newPassword: 'pendek' });
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
    });

    it('reset password untuk akun yang tidak ada', async () => {
      user.findUnique.mockResolvedValueOnce(null);
      const res = await http()
        .patch(`/auth/users/${TARGET_ID}/password`)
        .set(hrd)
        .send({ newPassword: 'PasswordBaru1' });
      expect(res.status).toBe(404);
      expect(res.body.code).toBe('NOT_FOUND');
    });

    it('reset password untuk target yang berperan HRD', async () => {
      user.findUnique.mockResolvedValueOnce({ id: TARGET_ID, role: 'HRD' });
      const res = await http()
        .patch(`/auth/users/${TARGET_ID}/password`)
        .set(hrd)
        .send({ newPassword: 'PasswordBaru1' });
      expect(res.status).toBe(403);
      expect(res.body.code).toBe('FORBIDDEN');
      expect(user.update).not.toHaveBeenCalled();
    });

    it('reset password karyawan oleh HRD', async () => {
      user.findUnique.mockResolvedValueOnce({ id: TARGET_ID, role: 'EMPLOYEE' });
      user.update.mockResolvedValueOnce({});
      const res = await http()
        .patch(`/auth/users/${TARGET_ID}/password`)
        .set(hrd)
        .send({ newPassword: 'PasswordBaru1' });
      expect(res.status).toBe(204);
      expect(user.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ updatedBy: HRD_ID }) }),
      );
    });
  });
});
