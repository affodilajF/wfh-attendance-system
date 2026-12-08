import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { PrismaClient, Role } from '../generated/identity';

const prisma = new PrismaClient();

const SEED_USERS = [
  {
    email: 'admin@perusahaan.com',
    password: 'Admin12345',
    role: Role.HRD,
    name: 'Admin HRD',
    position: 'HRD',
    department: 'SDM',
  },
  {
    email: 'budi@perusahaan.com',
    password: 'Karyawan123',
    role: Role.EMPLOYEE,
    name: 'Budi Santoso',
    position: 'STAFF IT',
    department: 'TEKNOLOGI',
  },
  {
    email: 'siti@perusahaan.com',
    password: 'Karyawan123',
    role: Role.EMPLOYEE,
    name: 'Siti Rahayu',
    position: 'STAFF KEUANGAN',
    department: 'KEUANGAN',
  },
  {
    email: 'andi@perusahaan.com',
    password: 'Karyawan123',
    role: Role.EMPLOYEE,
    name: 'Andi Pratama',
    position: 'OPERATOR PRODUKSI',
    department: 'PRODUKSI',
  },
  {
    email: 'dewi@perusahaan.com',
    password: 'Karyawan123',
    role: Role.EMPLOYEE,
    name: 'Dewi Lestari',
    position: 'STAFF PEMASARAN',
    department: 'PEMASARAN',
  },
];

async function main() {
  for (const u of SEED_USERS) {
    const exists = await prisma.user.findUnique({ where: { email: u.email } });
    if (exists) {
      console.log(`lewati, sudah ada: ${u.email}`);
      continue;
    }

    const passwordHash = await bcrypt.hash(u.password, 10);
    const userId = uuidv4();
    await prisma.$transaction(async (tx) => {
      await tx.user.create({
        data: {
          id: userId,
          email: u.email,
          passwordHash,
          role: u.role,
        },
      });
      await tx.employee.create({
        data: {
          id: userId,
          name: u.name,
          position: u.position,
          department: u.department,
        },
      });
    });
    console.log(`dibuat: ${u.email}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
