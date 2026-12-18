import fs from 'node:fs';
import path from 'node:path';
import { CERRADA, FOTO } from './constantes-e2e.js';

export const conFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return {};
};

export const conFotoYResuelta = (casa) => {
  conFoto(casa);
  return { SIA_E2E_CIERRE: JSON.stringify([{ category: CERRADA, author_name: 'Lola', closed_at: '2026-10-28T11:00:00.000Z' }]) };
};
