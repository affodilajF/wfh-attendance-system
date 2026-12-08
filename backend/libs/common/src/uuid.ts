export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

`regex untuk mengecek format UUID. Dipakai untuk memvalidasi :id sebelum query, supaya ID yang salah menghasilkan 404 yang rapi, bukan error Prisma.`