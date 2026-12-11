#!/bin/sh
set -eu
echo "crust-me: running migrations"
node scripts/migrate.mjs
echo "crust-me: starting server"
exec ./node_modules/.bin/tsx server/index.ts
