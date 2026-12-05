import { createApi } from '../../../ui/api.js';
import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearReasignacion } from '../reasignar-escalado.js';
import { API_BASE, COMPANEROS, ESCALADO, HTML, YO } from './constantes.js';

export const montar = async (t, { rutas = {} } = {}) => {
  const ventana = conDom(t, HTML);
  const antes = globalThis.FormData;
  globalThis.FormData = ventana.FormData;
  t.after(() => { globalThis.FormData = antes; });
  const llamadas = redFalsa(t, { 'GET /api/issues/teammates': () => ({ status: 200, body: { teammates: COMPANEROS } }), ...rutas });
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const reasignacion = crearReasignacion(raiz, { api: createApi(API_BASE, () => ({})), yo: YO, avisar: (texto) => sucesos.push(['aviso', texto]), alQuedarmela: async (id) => { sucesos.push(['mía', id]); } });
  const alCerrar = () => {
    sucesos.push(['cerrada']);
    reasignacion.cerrar();
    raiz.querySelector(conMarca('ventana-de-reasignar')).remove();
  };
  await reasignacion.abrir(ESCALADO, alCerrar);
  return { raiz, reasignacion, llamadas, sucesos, cerrarLaVentana: alCerrar, f: () => raiz.querySelector('[data-act-form="reassign"]') };
};

export const elegir = (f, valor) => {
  f.elements.to.value = valor;
  f.elements.to.dispatchEvent(new window.Event('change', { bubbles: true }));
};

export const escribir = (f, valor) => {
  f.elements.comment.value = valor;
  f.elements.comment.dispatchEvent(new window.Event('input', { bubbles: true }));
};

export const enviar = (f) => {
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  f.dispatchEvent(evento);
  return evento;
};

export const error = (f) => {
  const caja = f.querySelector(conMarca('error-de-reasignar'));
  return caja.hidden ? null : caja.textContent;
};

export const personasEnLaLista = (f) => [...f.querySelectorAll('[data-pick-opt]')].map((opcion) => [opcion.dataset.pickOpt, opcion.textContent]);

export const abrirElSelector = (f) => f.querySelector('[data-pick-btn]').setAttribute('aria-expanded', 'true');

export const selectoresAbiertos = (raiz) => raiz.querySelectorAll('[data-pick] [aria-expanded="true"]').length;
