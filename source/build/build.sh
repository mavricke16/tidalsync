#!/bin/sh
# Construit le plugin TidaLuna, puis dist/TidalSync.exe et dist/TidalSync-Serveur.exe (Windows 64 bits)
set -e
cd "$(dirname "$0")/.."
(cd luna && pnpm run build >/dev/null)
node -e "const fs=require('fs');const d='luna/dist/';const o={};for(const f of ['store.json','TidalSync.json','TidalSync.mjs'])o[f]=fs.readFileSync(d+f,'utf8');fs.writeFileSync('build/luna-embed.js','globalThis.__TS_LUNA='+JSON.stringify(o)+';')"
npx esbuild build/client-entry.js --bundle --platform=node --format=cjs --target=node22 --loader:.html=text --outfile=build/out/client.cjs --log-level=error
npx esbuild build/server-entry.js --bundle --platform=node --format=cjs --target=node22 --outfile=build/out/server.cjs --log-level=error
npx pkg build/out/client.cjs -t node22-win-x64 --no-bytecode --public-packages "*" --public -o dist/TidalSync.exe
npx pkg build/out/server.cjs -t node22-win-x64 --no-bytecode --public-packages "*" --public -o dist/TidalSync-Serveur.exe
