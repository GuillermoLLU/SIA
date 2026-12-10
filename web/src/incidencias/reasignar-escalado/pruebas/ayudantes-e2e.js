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

export const abrirReasignar = async (pagina) => {
  await pagina.click('[data-follow="team"]');
  await pagina.click('[data-esc-reassign="INC2"]', { force: true });
  await pagina.waitForSelector(conMarca('ventana-de-reasignar'));
};

export const enviadas = (pagina) => {
  const peticiones = [];
  pagina.on('request', (peticion) => { if (peticion.method() === 'POST' && /\/issues\/INC2\/(take|notes)$/.test(peticion.url())) peticiones.push(`${peticion.url().split('/').pop()} ${peticion.postData()}`); });
  return peticiones;
};
