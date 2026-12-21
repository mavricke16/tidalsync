#!/bin/sh
# Construit le plugin + server.cjs, copie dans le dépôt GitHub (avec le code source) et pousse.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
REPO=/home/claude/tidalsync
MSG="${1:-Mise à jour TidalSync}"
cd "$ROOT/luna" && pnpm run build >/dev/null
cd "$ROOT"
node -e "const fs=require('fs');const d='luna/dist/';const o={};for(const f of ['store.json','TidalSync.json','TidalSync.mjs'])o[f]=fs.readFileSync(d+f,'utf8');const F={};for(const f of fs.readdirSync('fonts'))if(f.endsWith('.woff2'))F[f]=fs.readFileSync('fonts/'+f).toString('base64');fs.writeFileSync('build/luna-embed.js','globalThis.__TS_LUNA='+JSON.stringify(o)+';globalThis.__TS_FONTS='+JSON.stringify(F)+';')"
npx esbuild build/server-entry.js --bundle --platform=node --format=cjs --target=node20 --outfile="$REPO/server.cjs" --log-level=error
# Code source complet (sans les dépendances ni les fichiers générés)
rm -rf "$REPO/source" && mkdir -p "$REPO/source"
tar -C "$ROOT" --exclude=node_modules --exclude='dist/*.exe' --exclude=build/out --exclude=build/luna-embed.js --exclude=config.json --exclude='*.map' -cf - . | tar -C "$REPO/source" -xf -
cd "$REPO"
git add -A
if git diff --cached --quiet; then echo "Rien de nouveau"; exit 0; fi
git -c user.name="mavricke16" -c user.email="mavricke16@users.noreply.github.com" commit -qm "$MSG"
git -c push.negotiate=true push -q origin HEAD:main 2>&1 | grep -v negotiation || true
git ls-remote origin main
grep -o '"hash":"[^"]*"' "$ROOT/luna/dist/TidalSync.json"
