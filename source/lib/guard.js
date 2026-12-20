// Garde-fou pour la version .exe : affiche l'erreur, l'écrit dans un fichier et garde la fenêtre ouverte.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export function installGuard(name) {
  const exeDir = process.pkg ? path.dirname(process.execPath) : process.cwd();
  const inZip = process.pkg && /\\Temp\d*_[^\\]*\.zip\\/i.test(process.execPath);
  if (inZip) fatal(`${name} est lancé depuis l'intérieur du fichier .zip.\nFais clic droit sur le .zip → « Extraire tout… », puis lance le .exe depuis le dossier extrait.`);
  const onErr = (e) => fatal(`${e?.stack || e}`);
  process.on('uncaughtException', onErr);
  process.on('unhandledRejection', onErr);

  function fatal(msg) {
    const text = `[${new Date().toISOString()}] ${name} — erreur :\n${msg}\n\nVersion de Windows : ${os.release()} | Dossier : ${exeDir}\n`;
    console.error('\n==========================================\n' + text + '==========================================');
    for (const dir of [exeDir, os.tmpdir()]) {
      try { fs.writeFileSync(path.join(dir, `${name}-erreur.txt`), text); console.error(`Détail enregistré dans : ${path.join(dir, name + '-erreur.txt')}`); break; } catch {}
    }
    if (process.pkg || process.platform === 'win32') {
      console.error('\nAppuie sur Entrée pour fermer cette fenêtre.');
      try { process.stdin.resume(); process.stdin.once('data', () => process.exit(1)); } catch { setTimeout(() => process.exit(1), 600000); }
    } else process.exit(1);
  }
  return { exeDir, fatal };
}

// Dossier où on peut écrire les réglages (à côté du .exe, sinon %APPDATA%\TidalSync).
export function writableDir(preferred) {
  try { const t = path.join(preferred, '.ts-write-test'); fs.writeFileSync(t, ''); fs.unlinkSync(t); return preferred; }
  catch {
    const alt = path.join(process.env.APPDATA || os.homedir(), 'TidalSync');
    fs.mkdirSync(alt, { recursive: true }); return alt;
  }
}
