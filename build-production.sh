#!/bin/bash

echo "Starting optimized production build..."

# Build frontend with minimal output
echo "Building frontend..."
NODE_ENV=production npx vite build --minify terser 2>&1 | grep -E "(vite|error|fail)" || true

# Build backend if frontend succeeds
if [ -d "dist/client" ]; then
  echo "Building backend..."
  npx esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist --minify 2>&1 | grep -E "(esbuild|error|fail)" || true
  echo "Build completed!"
else
  echo "Frontend build failed"
  exit 1
fi