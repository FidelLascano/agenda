#!/usr/bin/env bash
set -euo pipefail

pushd "$(dirname "$0")/..">/dev/null

echo "🔧 Clean"
rm -rf backend/node_modules backend/dist

echo "📦 Install"
cd backend
npm ci

echo "🧪 Typecheck"
npm run typecheck

echo "🏗️ Build"
npm run build

echo "🗃️ Migrations (DEV)"
npm run migration:run:dev

echo "✅ OK"
