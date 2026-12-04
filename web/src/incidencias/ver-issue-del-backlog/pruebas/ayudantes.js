import { createApi } from '../../../ui/api.js';
import { asentar, conDom, pulsar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearPanelDeLaIssue } from '../ver-issue-del-backlog.js';
import { asignacionFalsa } from './ayudantes-puras.js';
import { AHORA, API_BASE, HTML } from './constantes.js';

const respuesta = (cuerpo, status = 200) => new Response(JSON.stringify(cuerpo), { status });

export const montar = (t, respuestas) => {
  conDom(t, HTML);
  const raiz = document.querySelector(conMarca('raiz'));
  const sucesos = [];
  const pendientes = {};
  const fetch = async (url) => {
    const id = decodeURIComponent(new URL(url).pathname.split('/').pop());
    sucesos.push(['pide', id]);
    const r = respuestas[id];
    if (r === 'espera') return new Promise((listo) => { pendientes[id] = (detalle) => listo(respuesta(detalle)); });
    return r instanceof Error ? respuesta({ error: r.message }, 500) : respuesta(r);
  };
  const api = createApi(API_BASE, () => ({}), { fetch });
  const panel = crearPanelDeLaIssue(raiz, { api, avisar: (texto) => sucesos.push(['avisa', texto]), alCambiar: () => { sucesos.push(['cambia']); raiz.querySelector('[data-side]').innerHTML = panel.html(AHORA); }, asignacion: asignacionFalsa(sucesos) });
  return { raiz, sucesos, panel, pendientes };
};

export const lateral = (raiz) => raiz.querySelector('[data-side]');

export const clicar = async (elemento) => {
  pulsar(elemento, 'click');
  await asentar();
};
