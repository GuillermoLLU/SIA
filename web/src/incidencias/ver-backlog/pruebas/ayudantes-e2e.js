import fs from 'node:fs';
import path from 'node:path';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { FOTO, LA_COLA, QUIEN_REPARTE } from './constantes-e2e.js';

const conFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return {};
};

export const abrirElBacklog = async (t) => {
  const abierto = await abrirSia(t, { usuario: QUIEN_REPARTE, entorno: conFoto });
  await abierto.pagina.waitForSelector(conMarca('lista-del-backlog'));
  return abierto;
};

export const filas = (pagina) => pagina.$$eval(`${conMarca('lista-del-backlog')} [data-id]`, (els) => els.map((e) => e.dataset.id).sort());

export const contarLasPeticiones = (pagina) => {
  const pedidas = [];
  pagina.on('request', (peticion) => { if (new URL(peticion.url()).pathname === LA_COLA) pedidas.push(peticion.method()); });
  return pedidas;
};
