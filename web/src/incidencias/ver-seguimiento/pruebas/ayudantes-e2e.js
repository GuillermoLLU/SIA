import fs from 'node:fs';
import path from 'node:path';
import { FOTO, NOTA_PROPIA } from './constantes-e2e.js';

export const conFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return {};
};

export const conNotaPropia = (entorno) => ({ ...entorno, SIA_E2E_NOTAS: JSON.stringify([{ ...NOTA_PROPIA, created_at: new Date().toISOString() }]) });

export const desplegada = (pagina, clave) => pagina.getAttribute(`[data-note-key="${clave}"] [data-note-fold]`, 'aria-expanded');
