import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { abrirVentana } from '../ventana.js';
import { VENTANA_DE_PRUEBA } from './constantes.js';

export const abrirLaDePrueba = (t) => {
  conDom(t);
  return abrirVentana(VENTANA_DE_PRUEBA);
};

export const pieza = (marca) => document.querySelector(conMarca(marca));

export const pulsar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));

export const apretar = (elemento) => elemento.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
