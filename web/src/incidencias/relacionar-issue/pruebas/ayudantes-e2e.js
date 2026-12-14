import fs from 'node:fs';
import path from 'node:path';
import { FOTO } from './constantes-e2e.js';

export const conFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return {};
};

export const relacionesEnviadas = (pagina) => {
  const cuerpos = [];
  pagina.on('request', (peticion) => { if (peticion.method() === 'POST' && peticion.url().endsWith('/issues/INC5/links')) cuerpos.push(peticion.postDataJSON()); });
  return cuerpos;
};

export const nodosDe = (pagina) => pagina.$$eval('[data-nodo]', (nodos) => nodos.map((nodo) => [nodo.dataset.nodo, nodo.dataset.papel, 'actual' in nodo.dataset]));
