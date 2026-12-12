#!/bin/sh
set -e

cd /app

# Test instance: the schema is pushed, there is no migration history yet.
# `db push` refuses changes that would lose data instead of applying them.
echo "[fp2] prisma db push..."
node node_modules/prisma/build/index.js db push --skip-generate --schema prisma/schema.prisma

echo "[fp2] starting..."
exec "$@"
