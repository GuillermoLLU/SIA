import { createApi } from '../../../ui/api.js';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearTraspaso } from '../traspasar-issue.js';
import { API_BASE, COMPANEROS, HTML, ISSUE } from './constantes.js';

export const montar = async (t, { rutas = {}, issue = ISSUE } = {}) => {
  const ventana = conDom(t, HTML);
  const antes = globalThis.FormData;
  globalThis.FormData = ventana.FormData;
  t.after(() => { globalThis.FormData = antes; });
  const llamadas = redFalsa(t, { 'GET /api/issues/teammates': () => ({ status: 200, body: { teammates: COMPANEROS } }), ...rutas });
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const traspaso = crearTraspaso(raiz, { api: createApi(API_BASE, () => ({})), avisar: (texto) => sucesos.push(['aviso', texto]), alTraspasar: async () => { sucesos.push(['traspasada']); }, alAnotar: async () => { sucesos.push(['anotada']); } });
  const alCerrar = () => {
    sucesos.push(['cerrada']);
    traspaso.cerrar();
    raiz.querySelector(conMarca('ventana-del-traspaso')).remove();
  };
  await traspaso.abrir(issue, alCerrar);
  return { raiz, traspaso, llamadas, sucesos, cerrarLaVentana: alCerrar, f: () => raiz.querySelector('[data-act-form="transfer"]') };
};

export const elegir = (f, nombre, valor) => {
  f.elements[nombre].value = valor;
  f.elements[nombre].dispatchEvent(new window.Event('change', { bubbles: true }));
};

export const escribir = (f, valor) => {
  f.elements.comment.value = valor;
  f.elements.comment.dispatchEvent(new window.Event('input', { bubbles: true }));
};

export const pulsar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));

export const enviar = (f) => {
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  f.dispatchEvent(evento);
  return evento;
};

export const error = (f) => {
  const caja = f.querySelector(conMarca('error-del-traspaso'));
  return caja.hidden ? null : caja.textContent;
};

export const companerosEnLaLista = (f) => [...f.querySelectorAll('[data-transfer-pane="person"] [data-pick-opt]')].map((opcion) => opcion.dataset.pickOpt);

export const modo = (f) => [f.elements.mode.value, ...[...f.querySelectorAll('[data-transfer-mode]')].map((boton) => boton.getAttribute('aria-pressed')), ...[...f.querySelectorAll('[data-transfer-pane]')].map((panel) => panel.hidden)];

export const abrirElSelector = (f, panel) => f.querySelector(`[data-transfer-pane="${panel}"] [data-pick-btn]`).setAttribute('aria-expanded', 'true');

export const selectoresAbiertos = (raiz) => raiz.querySelectorAll('[data-pick] [aria-expanded="true"]').length;
