import fs from 'node:fs';
import path from 'node:path';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { AMPLIADO } from '../constantes.js';
import { FILA, FOTO } from './constantes-e2e.js';

export const conFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return {};
};

export const abrirLaIssue = async (pagina) => {
  await pagina.click(FILA);
  await pagina.waitForSelector(conMarca('pantalla-de-trabajo'));
};

export const panelesALaVista = (pagina) => pagina.$$eval('[data-wpanel]', (paneles) => paneles.filter((p) => !p.hidden).map((p) => p.dataset.wpanel));

export const ampliada = (pagina) => pagina.$eval(conMarca('pantalla-de-trabajo'), (el, clase) => el.classList.contains(clase), AMPLIADO);
