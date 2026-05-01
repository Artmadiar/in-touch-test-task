#!/bin/sh
set -e

# Mounted volume may replace prisma/ — regenerate client against the live schema.prisma
echo "Generating Prisma client..."
npx prisma generate

echo "Applying database schema..."
npx prisma db push --accept-data-loss

echo "Seeding database..."
npx prisma db seed

echo "Starting Next.js..."
exec npm run start
