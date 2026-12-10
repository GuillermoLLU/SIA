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

export const abrirLaIssue = (pagina) => pagina.click('[data-id="INC1"]');

export const abrirDividir = async (pagina) => {
  await pagina.click('[data-more]');
  await pagina.click('[data-act="split"]');
  await pagina.waitForSelector(conMarca('ventana-de-dividir'));
};
