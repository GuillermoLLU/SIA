import { createApi } from '../../../ui/api.js';
import { conDom, tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { redFalsa } from '../../../ui/pruebas/ayudantes-red.js';
import { crearSeguimiento } from '../ver-seguimiento.js';
import { API_BASE, HTML, ISSUE, RUTAS, TIMELINE, YO } from './constantes.js';

export const montar = (t, { rutas = {}, issue = ISSUE } = {}) => {
  const ventana = conDom(t, HTML);
  const medidor = { alCambiar: null, vigiladas: [], desconexiones: 0 };
  ventana.ResizeObserver = class {
    constructor(alCambiar) { medidor.alCambiar = alCambiar; }
    observe(elemento) { medidor.vigiladas.push(elemento); }
    disconnect() { medidor.desconexiones += 1; }
  };
  const llamadas = redFalsa(t, { ...RUTAS, ...rutas });
  const raiz = document.querySelector(conMarca('mesa'));
  const seguimiento = crearSeguimiento(raiz, { api: createApi(API_BASE, () => ({})), yo: YO });
  const pintar = () => {
    const { pestana, panel } = seguimiento.mostrar(issue, TIMELINE);
    raiz.querySelector('[data-wtab="notes"]').innerHTML = pestana;
    raiz.querySelector('[data-wpanel="notes"]').innerHTML = panel;
  };
  return {
    raiz,
    seguimiento,
    llamadas,
    medidor,
    pintar,
    pestana: () => raiz.querySelector('[data-wtab="notes"]'),
    nota: (clave) => raiz.querySelector(`[data-note-key="${clave}"]`),
    abiertas: () => [...raiz.querySelectorAll('[data-note-fold][aria-expanded="true"]')].map((caja) => caja.closest('[data-note-key]').dataset.noteKey),
  };
};

export const clicar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));

export const pliegue = (m, clave) => m.nota(clave).querySelector('[data-note-fold]');

export const pulsar = (elemento, key) => tecla(elemento, key);

export const medir = (caja, { visible, entera }) => {
  const primera = caja.querySelector(conMarca('primera-frase'));
  Object.defineProperty(primera, 'clientWidth', { value: visible });
  Object.defineProperty(primera, 'scrollWidth', { value: entera });
};
