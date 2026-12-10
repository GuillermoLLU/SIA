import { conDom } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { crearCajaDeTraspaso } from '../ver-el-traspaso.js';
import { HTML } from './constantes.js';

export const montar = (t) => {
  conDom(t, HTML);
  const raiz = document.querySelector(conMarca('mesa'));
  return { raiz, caja: crearCajaDeTraspaso(raiz), el: (marca) => document.querySelector(conMarca(marca)) };
};

export const lanzar = (elemento, tipo, relatedTarget = null) => elemento.dispatchEvent(new window.MouseEvent(tipo, { bubbles: true, relatedTarget }));

export const enfocar = (elemento, tipo) => elemento.dispatchEvent(new window.FocusEvent(tipo, { bubbles: true }));

export const dondeEsta = (caja) => [caja.parentElement.dataset.marca ?? caja.parentElement.tagName, caja.classList.contains('show'), caja.style.top, caja.style.left];
