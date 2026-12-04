import { asentar, conDom, pulsar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearPanelDeLaIssue } from '../ver-issue-del-backlog.js';
import { asignacionFalsa } from './ayudantes-puras.js';
import { AHORA, HTML } from './constantes.js';

export const montar = (t, respuestas) => {
  conDom(t, HTML);
  const raiz = document.querySelector(conMarca('raiz'));
  const sucesos = [];
  const pendientes = {};
  const api = { get: (id) => { sucesos.push(['pide', id]); const r = respuestas[id]; return r instanceof Error ? Promise.reject(r) : r === 'espera' ? new Promise((listo) => { pendientes[id] = listo; }) : Promise.resolve(r); } };
  const panel = crearPanelDeLaIssue(raiz, { api, avisar: (texto) => sucesos.push(['avisa', texto]), alCambiar: () => { sucesos.push(['cambia']); raiz.querySelector('[data-side]').innerHTML = panel.html(AHORA); }, asignacion: asignacionFalsa(sucesos) });
  return { raiz, sucesos, panel, pendientes };
};

export const lateral = (raiz) => raiz.querySelector('[data-side]');

export const clicar = async (elemento) => {
  pulsar(elemento, 'click');
  await asentar();
};
