import fs from 'node:fs';
import path from 'node:path';
import { ENLACES, FOTO, FOTO_DE_REMEDY } from './constantes-e2e.js';

export const conFotoYEnlaces = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return { SIA_E2E_ENLACES: JSON.stringify(ENLACES) };
};

export const conFotoDeRemedy = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO_DE_REMEDY));
  return {};
};

export const quitadasEnviadas = (pagina) => {
  const cuerpos = [];
  pagina.on('request', (peticion) => { if (peticion.method() === 'DELETE' && peticion.url().endsWith('/issues/INC5/links')) cuerpos.push(peticion.postDataJSON()); });
  return cuerpos;
};
