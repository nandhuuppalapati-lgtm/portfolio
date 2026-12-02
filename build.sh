#!/usr/bin/env bash
set -e

if [ -d "frontend" ]; then
  cd frontend
  npm install
  npm run build
elif [ -d "../frontend" ]; then
  cd ../frontend
  npm install
  npm run build
  mkdir -p ../backend/frontend
  rm -rf ../backend/frontend/dist
  cp -r dist ../backend/frontend/dist
else
  npm install
  npm run build
fi
