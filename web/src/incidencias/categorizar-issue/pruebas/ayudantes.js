import { createApi } from '../../../ui/api.js';
import { asentar, conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearCategorizacion } from '../categorizar-issue.js';
import { API_BASE, HTML, ISSUE } from './constantes.js';

export const montar = (t, rutas, { issue = ISSUE } = {}) => {
  conDom(t, HTML);
  const llamadas = redFalsa(t, rutas);
  const raiz = document.querySelector(conMarca('mesa'));
  const sucesos = [];
  const abierta = { issue };
  const categorizacion = crearCategorizacion(raiz, {
    api: createApi(API_BASE, () => ({})),
    avisar: (texto) => sucesos.push(['aviso', texto]),
    issueAbierta: () => abierta.issue,
    alGuardar: async (id) => { sucesos.push(['guardada', id]); },
  });
  return { raiz, categorizacion, llamadas, sucesos, abierta, panel: () => raiz.querySelector('[data-wpanel="categorization"]') };
};

export const pulsar = async (elemento) => {
  elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
  await asentar();
};

// abrir el desplegable de un nivel y elegir una opción
export const elegirEn = async (raiz, nombre, valor) => {
  const selector = raiz.querySelector(`[name="${nombre}"]`).closest('[data-pick]');
  await pulsar(selector.querySelector('[data-pick-btn]'));
  await pulsar(selector.querySelector(`[data-pick-opt="${valor}"]`));
};

export const guardar = async (raiz) => {
  raiz.querySelector(conMarca('formulario-de-categorizacion')).dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  await asentar();
};

export const valorDe = (raiz, nombre) => raiz.querySelector(`[name="${nombre}"]`).value;
