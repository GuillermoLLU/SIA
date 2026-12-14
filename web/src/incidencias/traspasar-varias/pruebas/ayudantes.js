import { createApi } from '../../../ui/api.js';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearTraspasoDeVarias } from '../traspasar-varias.js';
import { API_BASE, COMPANEROS, DESK, HTML } from './constantes.js';

export const montar = async (t, { rutas = {}, desk = DESK, alAbrir = async () => {} } = {}) => {
  const ventana = conDom(t, HTML);
  const antes = globalThis.FormData;
  globalThis.FormData = ventana.FormData;
  t.after(() => { globalThis.FormData = antes; });
  const llamadas = redFalsa(t, { 'GET /api/issues/teammates': () => ({ status: 200, body: { teammates: COMPANEROS } }), ...rutas });
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const varias = crearTraspasoDeVarias(raiz, {
    api: createApi(API_BASE, () => ({})),
    avisar: (texto) => sucesos.push(['aviso', texto]),
    avisarDelFallo: (texto) => sucesos.push(['fallo', texto]),
    alAbrir,
    alTraspasar: async () => { sucesos.push(['al dia']); },
  });
  const alCerrar = () => {
    sucesos.push(['cerrada']);
    varias.cerrar();
    raiz.querySelector(conMarca('ventana-de-traspasar-varias')).remove();
  };
  await varias.abrir({ desk }, alCerrar);
  return { raiz, varias, llamadas, sucesos, cerrarLaVentana: alCerrar, f: () => raiz.querySelector('[data-act-form="transfer-many"]') };
};

const lanzar = (elemento, tipo) => elemento.dispatchEvent(new window.Event(tipo, { bubbles: true }));

export const pulsar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));

export const marcar = (f, id, marcada = true) => {
  const casilla = f.querySelector(`[data-tv-issue="${id}"]`);
  casilla.checked = marcada;
  lanzar(casilla, 'change');
};

export const marcarTodo = (f, marcada = true) => {
  const casilla = f.querySelector('[data-tv-all]');
  casilla.checked = marcada;
  lanzar(casilla, 'change');
};

export const elegirCompanero = (f, id) => {
  f.elements.to.value = id;
  lanzar(f.elements.to, 'input');
};

export const elegirEquipo = (f, id) => {
  f.elements.team.value = id;
  lanzar(f.elements.team, 'input');
};

export const escribir = (f, valor) => {
  f.elements.comment.value = valor;
  lanzar(f.elements.comment, 'input');
};

export const enviar = (f) => {
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  f.dispatchEvent(evento);
  return evento;
};

export const error = (f) => {
  const caja = f.querySelector(conMarca('error-del-traspaso-de-varias'));
  return caja.hidden ? null : caja.textContent;
};

export const casillas = (f) => [...f.querySelectorAll('[data-tv-issue]')].map((c) => `${c.dataset.tvIssue}${c.checked ? ' marcada' : ''}${c.disabled ? ' apagada' : ''}`);

export const contador = (f) => [f.querySelector('[data-tv-count]').textContent, f.querySelector('[data-tv-all]').checked, f.querySelector(conMarca('traspasar-varias')).disabled];

export const titulos = (f) => [...f.querySelectorAll('[data-tv-fila]')].filter((fila) => fila.title).map((fila) => fila.title);

export const modo = (f) => [f.elements.mode.value, ...[...f.querySelectorAll('[data-tv-mode]')].map((b) => b.getAttribute('aria-pressed')), ...[...f.querySelectorAll('[data-tv-pane]')].map((p) => p.hidden)];
