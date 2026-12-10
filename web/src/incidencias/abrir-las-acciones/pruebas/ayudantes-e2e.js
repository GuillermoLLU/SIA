import fs from 'node:fs';
import path from 'node:path';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { COGIDAS, CONTACTO, FILA, FOTO, QUIEN_TRABAJA } from './constantes-e2e.js';

export const conFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return {};
};

export const abrirConLaMesa = (t) => abrirSia(t, { usuario: QUIEN_TRABAJA, entorno: conFoto, cogidas: COGIDAS });

export const abrirLaIssue = async (pagina) => {
  await pagina.click(FILA);
  await pagina.waitForSelector(conMarca('pantalla-de-trabajo'));
};

export const elegir = async (pagina, accion) => {
  await pagina.click('[data-more]');
  await pagina.click(accion);
};

export const abrirElContacto = async (pagina) => {
  await elegir(pagina, CONTACTO);
  await pagina.waitForSelector(conMarca('ventana-del-contacto'));
};

export const cerrada = (pagina) => pagina.waitForSelector(conMarca('ventana-del-contacto'), { state: 'detached' });

export const arrastrarHastaLaEsquina = async (pagina, marca) => {
  const caja = await pagina.locator(conMarca(marca)).boundingBox();
  await pagina.mouse.move(caja.x + 10, caja.y + 10);
  await pagina.mouse.down();
  await pagina.mouse.move(5, 5, { steps: 5 });
  await pagina.mouse.up();
};

export const cuantas = (pagina, marca) => pagina.locator(conMarca(marca)).count();
