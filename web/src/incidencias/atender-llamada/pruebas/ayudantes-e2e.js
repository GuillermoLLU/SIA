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

export const notasEnviadas = (pagina) => {
  const cuerpos = [];
  pagina.on('request', (peticion) => { if (peticion.method() === 'POST' && peticion.url().endsWith(`/issues/${ID_E2E}/notes`)) cuerpos.push(peticion.postDataJSON()); });
  return cuerpos;
};

export const abrirLaLlamada = async (pagina) => {
  await pagina.fill('[data-incoming-q]', '27680016');
  await pagina.click(`[data-incoming-open="${ID_E2E}"]`);
  await pagina.waitForSelector('[data-incoming-modal] [data-note-key="r0"]');
};

export const elegirCriticidad = async (pagina, valor) => {
  await pagina.click('[data-incoming-modal] [data-pick-btn]');
  await pagina.click(`[data-incoming-modal] [data-pick-opt="${valor}"]`);
};

export const marcasDeCriticidad = (pagina) => Promise.all([pagina.isVisible(conMarca('criticidad-cambiada')), pagina.isVisible(conMarca('cambios-sin-guardar'))]);

export const cambiosEnviados = (pagina) => {
  const rutas = [];
  pagina.on('request', (peticion) => { if (peticion.method() !== 'GET') rutas.push(peticion.url().split('/api/')[1]); });
  return rutas;
};
