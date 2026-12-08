#!/bin/sh
set -e

if [ -d "apps/${APP}/prisma" ]; then
  npx prisma migrate deploy --schema "apps/${APP}/prisma/schema.prisma"
fi

exec node "dist/apps/${APP}/main.js"
