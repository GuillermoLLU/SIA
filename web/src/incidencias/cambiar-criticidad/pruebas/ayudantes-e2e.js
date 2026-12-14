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

export const abrirLaVentana = async (pagina) => {
  await pagina.click('[data-list="doing"] [data-id="INC1"]');
  await pagina.click(conMarca('cambiar-criticidad'));
  await pagina.waitForSelector(conMarca('ventana-de-cambiar-criticidad'));
};

export const elegirCriticidad = async (pagina, valor) => {
  await pagina.click(`${conMarca('ventana-de-cambiar-criticidad')} [data-pick-btn]`);
  await pagina.click(`${conMarca('ventana-de-cambiar-criticidad')} [data-pick-opt="${valor}"]`);
};

export const opcionesVisibles = (pagina) => pagina.locator(`${conMarca('ventana-de-cambiar-criticidad')} [data-pick-opt]`).evaluateAll((opciones) => opciones.filter((o) => o.offsetParent !== null).map((o) => o.dataset.pickOpt));

export const cambiosEnviados = (pagina) => {
  const rutas = [];
  pagina.on('request', (peticion) => { if (peticion.method() !== 'GET') rutas.push(peticion.url()); });
  return rutas;
};

export const guardarApagado = (pagina) => Promise.all([pagina.isDisabled(conMarca('guardar-la-criticidad')), pagina.isVisible(conMarca('falta-para-guardar-la-criticidad'))]);
