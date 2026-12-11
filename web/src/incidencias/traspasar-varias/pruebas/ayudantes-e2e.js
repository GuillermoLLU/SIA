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

export const notasEnviadas = (pagina) => {
  const notas = [];
  pagina.on('request', (peticion) => {
    if (peticion.method() === 'POST' && peticion.url().endsWith('/notes')) notas.push([peticion.url().split('/issues/')[1].split('/')[0], peticion.postDataJSON().body]);
  });
  return notas;
};

export const abrirLaVentana = async (pagina) => {
  await pagina.dblclick(conMarca('abrir-traspasar-varias'));
  await pagina.waitForSelector(conMarca('ventana-de-traspasar-varias'));
};
