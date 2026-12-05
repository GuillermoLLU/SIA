import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { abrirPrimeraCarga } from '../primera-carga.js';
import { AHORA } from './constantes.js';

export const abrirLaPrimeraCarga = (t) => {
  conDom(t);
  t.mock.timers.enable({ apis: ['Date'], now: AHORA.getTime() });
  const elegidos = [];
  abrirPrimeraCarga({ alElegir: (rango) => elegidos.push(rango) });
  return elegidos;
};

export const pieza = (marca) => document.querySelector(conMarca(marca));

export const boton = (atributo, valor) => document.querySelector(`[${atributo}="${valor}"]`);

export const pulsar = (elemento, clics) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail: clics }));

export const apretar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
