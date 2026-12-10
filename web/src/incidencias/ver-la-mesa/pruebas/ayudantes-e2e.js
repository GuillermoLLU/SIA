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

export const piezasEnLaMesa = (pagina) => pagina.$eval(conMarca('la-mesa'), (mesa, marcas) => marcas.map((marca) => Boolean(mesa.querySelector(`[data-marca="${marca}"]`))), ['mis-cifras', 'en-curso', 'resueltas', 'mi-dia', 'mi-historico']);
