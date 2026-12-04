import { createApi } from '../../../ui/api.js';
import { asentar, conDom, pulsar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearBacklog } from '../ver-backlog.js';
import { API_BASE, CERRADO, HTML } from './constantes.js';

const respuesta = (cuerpo, status = 200) => new Response(JSON.stringify(cuerpo), { status });

export const montar = (t, { respuestas, lateral = CERRADO }) => {
  conDom(t, HTML);
  const raiz = document.querySelector(conMarca('raiz'));
  const sucesos = [];
  const pendientes = [];
  const fetch = async (url) => {
    sucesos.push(['pide', new URL(url).searchParams.get('rule')]);
    const r = respuestas.shift();
    if (r === 'espera') return new Promise((listo) => pendientes.push((datos) => listo(respuesta(datos))));
    return r instanceof Error ? respuesta({ error: r.message }, 500) : respuesta(r);
  };
  const api = createApi(API_BASE, () => ({}), { fetch });
  const backlog = crearBacklog(raiz, { api, avisar: (texto) => sucesos.push(['avisa', texto]), lateral, alPulsarFila: (id) => sucesos.push(['fila', id]) });
  return { raiz, sucesos, backlog, pendientes };
};

export const clicar = async (elemento) => {
  pulsar(elemento, 'click');
  await asentar();
};

export const dobleClic = async (elemento) => {
  [1, 2].forEach((detail) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail })));
  await asentar();
};

export const de = (raiz, selector) => raiz.querySelector(selector);

export const filas = (raiz) => [...raiz.querySelectorAll('[data-id]')].map((f) => f.dataset.id);

export const buscar = async (raiz, texto, cursor) => {
  const buscador = de(raiz, '[data-q]');
  buscador.value = texto;
  buscador.setSelectionRange(cursor, cursor);
  buscador.dispatchEvent(new window.Event('input', { bubbles: true }));
  await asentar();
};

export const elegirRegla = async (raiz, regla) => {
  const campo = de(raiz, 'input[name="rule"]');
  campo.value = regla;
  campo.dispatchEvent(new window.Event('input', { bubbles: true }));
  await asentar();
};
