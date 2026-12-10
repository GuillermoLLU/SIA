import fs from 'node:fs';
import path from 'node:path';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { FOTO } from './constantes-e2e.js';

export const conFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return {};
};

export const abrirTraspasar = async (pagina) => {
  await pagina.click('[data-more]');
  await pagina.click('[data-act="transfer"]');
  await pagina.waitForSelector(conMarca('ventana-del-traspaso'));
};

export const notasEnviadas = (pagina) => {
  const cuerpos = [];
  pagina.on('request', (peticion) => { if (peticion.method() === 'POST' && peticion.url().endsWith('/issues/INC1/notes')) cuerpos.push(peticion.postDataJSON()); });
  return cuerpos;
};
