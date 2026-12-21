#!/bin/sh
# Build Shop VM and swap it into dist/ (served at /shop-vm/ via pub/shop-vm -> ../shop-vm/dist)
set -e
cd "$(dirname "$0")"

npm ci
npx vite build --outDir dist_temp --emptyOutDir

[ -d dist ] && mv dist dist_old
mv dist_temp dist
rm -rf dist_old

echo "Deployment completed successfully."
