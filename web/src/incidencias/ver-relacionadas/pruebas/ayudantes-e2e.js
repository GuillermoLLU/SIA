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

export const cuantasEn = (pagina, marca) => pagina.$eval(conMarca(marca), (lista) => lista.children.length);

export const nodosDe = (pagina) => pagina.$$eval('[data-nodo]', (nodos) => ({
  padre: nodos.filter((nodo) => nodo.dataset.papel === 'padre').map((nodo) => nodo.dataset.nodo),
  hijas: nodos.filter((nodo) => nodo.dataset.papel === 'hija').length,
  actual: nodos.filter((nodo) => 'actual' in nodo.dataset).map((nodo) => nodo.dataset.nodo),
}));
