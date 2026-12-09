import fs from 'node:fs';
import path from 'node:path';
import { FOTO } from './constantes-e2e.js';

// la foto en el workspace del bridge (sin Remedy)
export const conFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return {};
};
