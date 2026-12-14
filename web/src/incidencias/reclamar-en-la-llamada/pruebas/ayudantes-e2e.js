import fs from 'node:fs';
import path from 'node:path';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { FOTO, ID_E2E } from './constantes-e2e.js';

export const conFoto = (casa) => {
  const carpeta = path.join(casa, 'workspace', 'issues');
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify(FOTO));
  return {};
};

export const abrirLaReclamacion = async (pagina) => {
  await pagina.fill('[data-incoming-q]', '27680010');
  await pagina.click(`[data-incoming-open="${ID_E2E}"]`);
  await pagina.waitForSelector(conMarca('escalada-de-la-llamada'));
  await pagina.click(conMarca('reclamar-en-la-llamada'));
  await pagina.waitForSelector(conMarca('ventana-de-reclamar-en-la-llamada'));
};

export const cambiosEnviados = (pagina) => {
  const rutas = [];
  pagina.on('request', (peticion) => { if (peticion.method() !== 'GET') rutas.push(peticion.url()); });
  return rutas;
};

export const enviarApagado = (pagina) => Promise.all([pagina.isDisabled(conMarca('enviar-la-reclamacion')), pagina.isVisible(conMarca('falta-para-reclamar'))]);
