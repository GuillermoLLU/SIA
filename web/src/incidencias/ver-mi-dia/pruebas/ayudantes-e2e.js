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

export const loQueLleva = (pagina) => pagina.$eval(conMarca('mi-dia'), (dia, fecha) => [Boolean(dia.querySelector(fecha)), Boolean(dia.querySelector('[data-take]'))], conMarca('fecha-de-la-foto'));
