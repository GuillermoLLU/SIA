import fs from 'node:fs';
import path from 'node:path';
import { FOTO } from './constantes-e2e.js';

export const conFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return {};
};

export const reclamacionesEnviadas = (pagina) => {
  const cuerpos = [];
  pagina.on('request', (peticion) => { if (peticion.method() === 'POST' && peticion.url().endsWith('/issues/INC1/chase')) cuerpos.push(peticion.postDataJSON()); });
  return cuerpos;
};
