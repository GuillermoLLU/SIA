import { conDom } from '../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../ui/pruebas/ayudantes-marcas.js';
import { progressCover } from '../progress-cover.js';

export const capaEnHora = (t, ahora, alCancelar) => {
  conDom(t);
  t.mock.timers.enable({ apis: ['Date'], now: ahora });
  return progressCover(alCancelar);
};

export const pieza = (capa, marca) => capa.el.querySelector(conMarca(marca));

export const de = (capa, marca) => pieza(capa, marca).textContent;

export const pasosDe = (capa) => [...pieza(capa, 'pasos-de-la-actualizacion').children].map((paso) => paso.className);

export const pulsar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
