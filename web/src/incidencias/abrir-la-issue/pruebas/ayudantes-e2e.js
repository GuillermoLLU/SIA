import fs from 'node:fs';
import path from 'node:path';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { FOTO, LA_ISSUE } from './constantes-e2e.js';

export const conFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return {};
};

export const contarLasPeticiones = (pagina) => {
  const pedidas = [];
  pagina.on('request', (peticion) => { if (new URL(peticion.url()).pathname === LA_ISSUE) pedidas.push(peticion.method()); });
  return pedidas;
};

export const conChat = (pagina) => pagina.waitForSelector(`${conMarca('hueco-del-chat')} > *`);
