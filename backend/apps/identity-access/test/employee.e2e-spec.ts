import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AllExceptionsFilter, createValidationPipe } from '@app/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma.service';

const HRD_ID = '33333333-3333-4333-8333-333333333333';
const EMPLOYEE_ID = '11111111-1111-4111-8111-111111111111';
const hrd = { 'x-user-id': HRD_ID, 'x-user-role': 'HRD' };
const employee = { 'x-user-id': EMPLOYEE_ID, 'x-user-role': 'EMPLOYEE' };

const row = {
  id: EMPLOYEE_ID,
  name: 'Budi Santoso',
  position: 'STAFF',
  department: 'IT',
  createdAt: new Date('2026-12-01T00:00:00Z'),
  updatedAt: new Date('2026-12-01T00:00:00Z'),
  user: { email: 'budi@perusahaan.com', role: 'EMPLOYEE' },
};

describe('Identity Access - Employee (e2e)', () => {
  let app: INestApplication;
  const tx = { user: { create: jest.fn() }, employee: { create: jest.fn() } };
  const prisma = {
    user: { findUnique: jest.fn() },
    employee: { findMany: jest.fn(), count: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
    $transaction: jest.fn(),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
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
    jest.clearAllMocks();
    prisma.$transaction.mockImplementation((arg: any) =>
      typeof arg === 'function' ? arg(tx) : Promise.all(arg),
    );
    prisma.employee.findMany.mockResolvedValue([]);
    prisma.employee.count.mockResolvedValue(0);
    prisma.employee.findUnique.mockResolvedValue(row);
    prisma.user.findUnique.mockResolvedValue(null);
    tx.user.create.mockResolvedValue({ id: EMPLOYEE_ID });
    tx.employee.create.mockResolvedValue({});
  });

  const http = () => request(app.getHttpServer());

  describe('akses dan daftar karyawan', () => {
    it('daftar karyawan tanpa role', async () => {
      const res = await http().get('/employees');
      expect(res.status).toBe(403);
      expect(res.body.code).toBe('FORBIDDEN');
    });

    it('daftar karyawan untuk EMPLOYEE', async () => {
      const res = await http().get('/employees').set(employee);
      expect(res.status).toBe(403);
    });
    it('pencarian memakai nama atau email', async () => {
      await http().get('/employees?search=budi').set(hrd);
      expect(prisma.employee.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ OR: expect.any(Array) }),
        }),
      );
    });
  });

  describe('detail karyawan', () => {
    it('detail karyawan dengan id bukan UUID', async () => {
      const res = await http().get('/employees/bukan-uuid').set(hrd);
      expect(res.status).toBe(404);
      expect(res.body.code).toBe('EMPLOYEE_NOT_FOUND');
    });

    it('detail karyawan dengan id yang tidak ada', async () => {
      prisma.employee.findUnique.mockResolvedValueOnce(null);
      const res = await http().get(`/employees/${EMPLOYEE_ID}`).set(hrd);
      expect(res.status).toBe(404);
      expect(res.body.code).toBe('EMPLOYEE_NOT_FOUND');
    });
  });

  describe('tambah karyawan', () => {
    const body = {
      email: 'Siti@Perusahaan.com ',
      password: 'Karyawan123',
      name: 'Siti Rahma',
      position: 'staff',
      department: 'it',
      role: 'EMPLOYEE',
    };

    it('tambah karyawan berhasil', async () => {
      const res = await http().post('/employees').set(hrd).send(body);
      expect(res.status).toBe(201);
      expect(tx.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ email: 'siti@perusahaan.com', role: 'EMPLOYEE', createdBy: HRD_ID }),
        }),
      );
      expect(tx.user.create.mock.calls[0][0].data.passwordHash).not.toBe('Karyawan123');
      expect(tx.employee.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ position: 'STAFF', department: 'IT' }),
        }),
      );
    });

    it('tambah karyawan dengan email yang sudah terdaftar', async () => {
      prisma.user.findUnique.mockResolvedValueOnce({ id: EMPLOYEE_ID });
      const res = await http().post('/employees').set(hrd).send(body);
      expect(res.status).toBe(409);
      expect(res.body.code).toBe('EMAIL_ALREADY_EXISTS');
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('tambah karyawan dengan password kurang dari 8 karakter', async () => {
      const res = await http().post('/employees').set(hrd).send({ ...body, password: 'pendek' });
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
    });

    it('tambah karyawan dengan nama kosong', async () => {
      const res = await http().post('/employees').set(hrd).send({ ...body, name: '   ' });
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
    });

    it('tambah karyawan dengan format email salah', async () => {
      const res = await http().post('/employees').set(hrd).send({ ...body, email: 'bukan-email' });
      expect(res.status).toBe(400);
      expect(JSON.stringify(res.body)).toContain('Format email tidak valid');
    });
  });

  describe('ubah karyawan', () => {
    it('ubah karyawan dengan field email', async () => {
      const res = await http()
        .patch(`/employees/${EMPLOYEE_ID}`)
        .set(hrd)
        .send({ email: 'lain@perusahaan.com' });
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
      expect(prisma.employee.update).not.toHaveBeenCalled();
    });

    it('ubah karyawan dengan nama lebih dari 100 karakter', async () => {
      const res = await http()
        .patch(`/employees/${EMPLOYEE_ID}`)
        .set(hrd)
        .send({ name: 'A'.repeat(101) });
      expect(res.status).toBe(400);
      expect(JSON.stringify(res.body)).toContain('Nama maksimal 100 karakter');
    });

    it('ubah jabatan dan departemen', async () => {
      prisma.employee.update.mockResolvedValueOnce({});
      const res = await http()
        .patch(`/employees/${EMPLOYEE_ID}`)
        .set(hrd)
        .send({ position: 'lead developer', department: 'engineering' });
      expect(res.status).toBe(200);
      expect(prisma.employee.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: EMPLOYEE_ID },
          data: expect.objectContaining({
            position: 'LEAD DEVELOPER',
            department: 'ENGINEERING',
            updatedBy: HRD_ID,
          }),
        }),
      );
    });
  });

  describe('batch lookup untuk service lain', () => {
    it('batch lookup dengan id karyawan', async () => {
      prisma.employee.findMany.mockResolvedValueOnce([
        { id: EMPLOYEE_ID, name: 'Budi Santoso', position: 'STAFF', department: 'IT' },
      ]);
      const res = await http()
        .post('/internal/employees/batchGet')
        .send({ employeeIds: [EMPLOYEE_ID] });
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([
        { id: EMPLOYEE_ID, name: 'Budi Santoso', position: 'STAFF', department: 'IT' },
      ]);
    });

    it('batch lookup dengan daftar id kosong', async () => {
      const res = await http().post('/internal/employees/batchGet').send({ employeeIds: [] });
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
      expect(prisma.employee.findMany).not.toHaveBeenCalled();
    });
  });
});
