import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { FOTO } from './constantes.js';

export const ficheroCon = (t, contenido) => {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-comprobar-asignado-'));
  t.after(() => fs.rmSync(carpeta, { recursive: true, force: true }));
  const fichero = path.join(carpeta, 'foto.json');
  if (contenido !== undefined) fs.writeFileSync(fichero, contenido);
  return fichero;
};

export const conFoto = (casa) => {
  fs.mkdirSync(path.join(casa, 'workspace', 'issues'), { recursive: true });
  fs.writeFileSync(path.join(casa, 'workspace', 'issues', 'foto.json'), JSON.stringify(FOTO));
  return {};
};
