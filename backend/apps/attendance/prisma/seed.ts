import { randomInt, randomUUID } from 'crypto';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'fs';
import { join } from 'path';
import { deflateSync } from 'zlib';
import { jakartaDate } from '../src/utils/date.util';
import { detectImageExt, MAX_PHOTO_BYTES } from '../src/utils/photo.util';
import { PrismaClient as AttendancePrismaClient } from '../generated/attendance';
import { PrismaClient as IdentityPrismaClient, Role } from '../../identity-access/generated/identity';

const identity = new IdentityPrismaClient();
const attendance = new AttendancePrismaClient();

const HARI_KERJA = 10;
const PALETTE: [number, number, number][] = [
  [66, 133, 244],
  [52, 168, 83],
  [251, 188, 5],
  [234, 67, 53],
  [154, 0, 255],
  [0, 172, 193],
];

const MENIT_MULAI = 7 * 60 + 30;
const MENIT_SELESAI = 8 * 60 + 45;

const SEED_ASSETS = join(process.cwd(), 'seed-assets');

function loadFotoContoh(): { buf: Buffer; ext: 'jpg' | 'png' }[] {
  let files: string[];
  try {
    files = readdirSync(SEED_ASSETS).filter((f) => /\.(jpe?g|png)$/i.test(f));
  } catch {
    return [];
  }

  const hasil: { buf: Buffer; ext: 'jpg' | 'png' }[] = [];
  for (const f of files) {
    const path = join(SEED_ASSETS, f);
    if (statSync(path).size > MAX_PHOTO_BYTES) {
      console.log(`dilewati, lebih dari 2 MB: ${f}`);
      continue;
    }
    const buf = readFileSync(path);
    const ext = detectImageExt(buf);
    if (!ext) {
      console.log(`dilewati, isinya bukan JPG/PNG: ${f}`);
      continue;
    }
    hasil.push({ buf, ext });
  }
  return hasil;
}

function hariKerjaTerakhir(jumlah: number): string[] {
  const hasil: string[] = [];
  const d = new Date(`${jakartaDate()}T00:00:00Z`);
  while (hasil.length < jumlah) {
    d.setUTCDate(d.getUTCDate() - 1);
    const hari = d.getUTCDay();
    if (hari !== 0 && hari !== 6) hasil.push(d.toISOString().slice(0, 10));
  }
  return hasil;
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(tipe: string, data: Buffer): Buffer {
  const panjang = Buffer.alloc(4);
  panjang.writeUInt32BE(data.length);
  const isi = Buffer.concat([Buffer.from(tipe, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(isi));
  return Buffer.concat([panjang, isi, crc]);
}

function buatFotoPng(warnaLatar: [number, number, number]): Buffer {
  const W = 240;
  const H = 320;
  const KULIT: [number, number, number] = [224, 172, 130];
  const PAKAIAN: [number, number, number] = [45, 55, 72];

  const raw = Buffer.alloc(H * (1 + W * 3));
  let p = 0;
  for (let y = 0; y < H; y++) {
    raw[p++] = 0; 
    for (let x = 0; x < W; x++) {
      let warna: [number, number, number] = [
        Math.round(warnaLatar[0] * (1 - (y / H) * 0.35)),
        Math.round(warnaLatar[1] * (1 - (y / H) * 0.35)),
        Math.round(warnaLatar[2] * (1 - (y / H) * 0.35)),
      ];
      if ((x - 120) ** 2 + (y - 125) ** 2 <= 52 * 52) warna = KULIT;
      else if (((x - 120) / 95) ** 2 + ((y - 330) / 115) ** 2 <= 1) warna = PAKAIAN;
      raw[p++] = warna[0];
      raw[p++] = warna[1];
      raw[p++] = warna[2];
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; 
  ihdr[9] = 2; 

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

async function main() {
  const users = await identity.user.findMany({
    where: { role: Role.EMPLOYEE },
    select: { id: true },
  });
  if (users.length === 0) {
    console.log('Belum ada karyawan. Jalankan seed:identity-access dulu.');
    return;
  }

  const karyawan = await identity.employee.findMany({
    where: { id: { in: users.map((u) => u.id) } },
    select: { id: true, name: true },
  });

  const dir = process.env.UPLOAD_DIR ?? './uploads';
  mkdirSync(dir, { recursive: true });
  const tanggal = hariKerjaTerakhir(HARI_KERJA);

  const fotoContoh = loadFotoContoh();
  console.log(
    fotoContoh.length > 0
      ? `memakai ${fotoContoh.length} foto dari seed-assets`
      : 'seed-assets kosong, memakai avatar buatan',
  );

  let dibuat = 0;
  for (const [i, emp] of karyawan.entries()) {
    const warna = PALETTE[i % PALETTE.length];
    for (const tgl of tanggal) {
      const sudahAda = await attendance.attendance.findFirst({
        where: { employeeId: emp.id, attendanceDate: new Date(tgl) },
      });
      if (sudahAda) continue;

      const menit = randomInt(MENIT_MULAI, MENIT_SELESAI + 1);
      const jam = String(Math.floor(menit / 60)).padStart(2, '0');
      const mnt = String(menit % 60).padStart(2, '0');
      const checkedInAt = new Date(`${tgl}T${jam}:${mnt}:00+07:00`);

      const foto =
        fotoContoh.length > 0
          ? fotoContoh[randomInt(fotoContoh.length)]
          : { buf: buatFotoPng(warna), ext: 'png' as const };
      const photoPath = join(dir, `${randomUUID()}.${foto.ext}`);
      writeFileSync(photoPath, foto.buf);

      await attendance.attendance.create({
        data: {
          employeeId: emp.id,
          attendanceDate: new Date(tgl),
          checkedInAt,
          photoPath,
        },
      });
      dibuat++;
    }
    console.log(`presensi ${emp.name}: ${tanggal.length} hari`);
  }
  console.log(`selesai, ${dibuat} presensi baru dibuat`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await identity.$disconnect();
    await attendance.$disconnect();
  });
