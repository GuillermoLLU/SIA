import fs from 'node:fs';
import path from 'node:path';
import { COMPANEROS, FOTO, ASIGNAR } from './constantes-e2e.js';

export const conFotoYEquipo = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return { SIA_E2E_COMPANEROS: JSON.stringify(COMPANEROS) };
};

export const asignadas = (pagina) => {
  const cuerpos = [];
  pagina.on('request', (peticion) => { if (peticion.method() === 'POST' && new URL(peticion.url()).pathname === ASIGNAR) cuerpos.push(peticion.postDataJSON()); });
  return cuerpos;
};
