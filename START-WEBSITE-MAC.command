#!/bin/bash
cd "$(dirname "$0")"
echo ""
echo "  Neha Singh Portfolio - Starting..."
echo ""
if ! command -v node >/dev/null 2>&1; then
  echo "  [X] Node.js install nahi hai. https://nodejs.org se LTS install karein."
  open https://nodejs.org
  read -p "Enter dabayein..." ; exit 1
fi
if [ ! -d node_modules ]; then
  echo "  [1/2] Pehli baar setup ho raha hai..."
  npm install || { echo "npm install fail hua"; read -p "Enter..."; exit 1; }
fi
[ -f .env ] || cp .env.example .env
echo ""
echo "  [OK] Website: http://localhost:3000"
echo "  [OK] Admin:   http://localhost:3000/admin"
echo "  Band karne ke liye Ctrl + C dabayein."
echo ""
(sleep 2; open http://localhost:3000) &
npm start
