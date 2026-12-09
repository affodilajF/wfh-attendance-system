import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AllExceptionsFilter, createValidationPipe } from '@app/common';
import { mkdtempSync, readdirSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { MAX_PHOTO_BYTES } from '../src/utils/photo.util';
import { PrismaService } from '../src/prisma.service';

const EMPLOYEE_ID = '11111111-1111-4111-8111-111111111111';
const OTHER_ID = '22222222-2222-4222-8222-222222222222';
const asEmployee = { 'x-user-id': EMPLOYEE_ID, 'x-user-role': 'EMPLOYEE' };
const asHrd = { 'x-user-id': OTHER_ID, 'x-user-role': 'HRD' };

const PNG_HEADER = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const fakePng = (size: number) => Buffer.concat([PNG_HEADER, Buffer.alloc(size - PNG_HEADER.length)]);

const profile = { id: EMPLOYEE_ID, name: 'Budi Santoso', position: 'STAFF', department: 'IT' };
const attendanceRow = {
  id: 'att-1',
  employeeId: EMPLOYEE_ID,
  attendanceDate: new Date('2026-12-08T00:00:00Z'),
  checkedInAt: new Date('2026-12-08T01:05:00Z'),
  photoPath: '/tmp/tidak-ada.png',
};

describe('Attendance (e2e)', () => {
  let app: INestApplication;
  let uploadDir: string;

  const attendance = { create: jest.fn(), findUnique: jest.fn(), findMany: jest.fn(), count: jest.fn() };
  const prisma = {
    attendance,
    $transaction: jest.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
  };

  beforeAll(async () => {
    uploadDir = mkdtempSync(join(tmpdir(), 'attendance-e2e-'));
    process.env.UPLOAD_DIR = uploadDir;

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
    rmSync(uploadDir, { recursive: true, force: true });
  });

  beforeEach(() => {
    attendance.create.mockReset();
    attendance.findUnique.mockReset();
    attendance.findMany.mockReset().mockResolvedValue([]);
    attendance.count.mockReset().mockResolvedValue(0);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const http = () => request(app.getHttpServer());
  const savedPhotos = () => readdirSync(uploadDir).length;

  describe('akses dan validasi', () => {
    it('daftar presensi semua karyawan tanpa role', async () => {
      const res = await http().get('/attendances');
      expect(res.status).toBe(403);
      expect(res.body.code).toBe('FORBIDDEN');
    });

    it('daftar presensi semua karyawan untuk EMPLOYEE', async () => {
      const res = await http().get('/attendances').set(asEmployee);
      expect(res.status).toBe(403);
    });

    it('filter attendanceDate yang tidak valid', async () => {
      const res = await http().get('/attendances?attendanceDate=2026-13-01').set(asHrd);
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
    });

    it('filter satu tanggal diteruskan ke query sebagai attendanceDate', async () => {
      await http().get('/attendances?attendanceDate=2026-12-08').set(asHrd);
      expect(attendance.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { attendanceDate: new Date('2026-12-08') } }),
      );
    });
  });

  describe('clock-in (POST /attendances)', () => {
    it('clock-in oleh HRD', async () => {
      const res = await http().post('/attendances').set(asHrd);
      expect(res.status).toBe(403);
      expect(res.body.code).toBe('FORBIDDEN');
    });

    it('clock-in tanpa foto', async () => {
      const res = await http().post('/attendances').set(asEmployee);
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('PHOTO_REQUIRED');
    });

    it('clock-in dengan file yang bukan gambar', async () => {
      const res = await http()
        .post('/attendances')
        .set(asEmployee)
        .attach('photo', Buffer.from('bukan gambar'), { filename: 'palsu.jpg', contentType: 'image/jpeg' });
      expect(res.status).toBe(400);
      expect(res.body.code).toBe('INVALID_IMAGE');
    });

    it('clock-in dengan foto lebih dari 2 MB', async () => {
      const res = await http()
        .post('/attendances')
        .set(asEmployee)
        .attach('photo', fakePng(MAX_PHOTO_BYTES + 1), { filename: 'besar.png', contentType: 'image/png' });
      expect(res.status).toBe(413);
      expect(res.body.code).toBe('PHOTO_TOO_LARGE');
      expect(attendance.create).not.toHaveBeenCalled();
    });

    it('clock-in berhasil', async () => {
      attendance.create.mockResolvedValueOnce({ id: 'att-1', checkedInAt: new Date() });
      const before = savedPhotos();
      const res = await http()
        .post('/attendances')
        .set(asEmployee)
        .attach('photo', fakePng(1024), { filename: 'foto.png', contentType: 'image/png' });
      expect(res.status).toBe(201);
      expect(res.body.data.id).toBe('att-1');
      expect(savedPhotos()).toBe(before + 1);
    });

    it('clock-in kedua di hari yang sama', async () => {
      attendance.create.mockRejectedValueOnce(Object.assign(new Error('dup'), { code: 'P2002' }));
      const before = savedPhotos();
      const res = await http()
        .post('/attendances')
        .set(asEmployee)
        .attach('photo', fakePng(1024), { filename: 'foto.png', contentType: 'image/png' });
      expect(res.status).toBe(409);
      expect(res.body.code).toBe('ALREADY_CHECKED_IN');
      expect(savedPhotos()).toBe(before);
    });

    it('clock-in saat simpan ke database gagal', async () => {
      attendance.create.mockRejectedValueOnce(new Error('database tidak tersedia'));
      const before = savedPhotos();
      const res = await http()
        .post('/attendances')
        .set(asEmployee)
        .attach('photo', fakePng(1024), { filename: 'foto.png', contentType: 'image/png' });
      expect(res.status).toBe(500);
      expect(res.body.code).toBe('INTERNAL_ERROR');
      expect(savedPhotos()).toBe(before);
    });
  });

  describe('foto dan riwayat', () => {
    it('karyawan tidak boleh melihat foto presensi orang lain', async () => {
      attendance.findUnique.mockResolvedValueOnce({ ...attendanceRow, employeeId: OTHER_ID });
      const res = await http().get('/attendances/att-1/photo').set(asEmployee);
      expect(res.status).toBe(403);
      expect(res.body.code).toBe('FORBIDDEN');
    });

    it('riwayat sendiri', async () => {
      jest.spyOn(global, 'fetch').mockResolvedValueOnce(
        new Response(JSON.stringify({ data: [profile] }), {
          headers: { 'Content-Type': 'application/json' },
        }),
      );
      attendance.findMany.mockResolvedValueOnce([attendanceRow]);
      attendance.count.mockResolvedValueOnce(1);

      const res = await http().get(`/attendances/employees/${EMPLOYEE_ID}`).set(asEmployee);
      expect(res.status).toBe(200);
      expect(res.body.data[0].attendanceDate).toBe('2026-12-08');
      expect(res.body.data[0].employee).toEqual(profile);
    });

    it('monitoring saat Identity Service mati', async () => {
      jest.spyOn(global, 'fetch').mockRejectedValueOnce(new Error('connection refused'));
      attendance.findMany.mockResolvedValueOnce([attendanceRow]);
      attendance.count.mockResolvedValueOnce(1);

      const res = await http().get('/attendances').set(asHrd);
      expect(res.status).toBe(500);
      expect(res.body.code).toBe('INTERNAL_ERROR');
    });
  });
});
