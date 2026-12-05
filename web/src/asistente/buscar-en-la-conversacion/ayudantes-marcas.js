import { posicionesDe } from './ayudantes-reglas.js';
import { FUERA_DE_LA_BUSQUEDA, LA_ACTUAL, TODAS } from './constantes.js';

const seBusca = (nodo) => (nodo.parentNode.closest(FUERA_DE_LA_BUSQUEDA) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT);

const textosDe = (hilo) => {
  const paseo = document.createTreeWalker(hilo, NodeFilter.SHOW_TEXT, seBusca);
  const textos = [];
  while (paseo.nextNode()) textos.push(paseo.currentNode);
  return textos;
};

const rangoDe = (nodo, { desde, hasta }) => {
  const rango = new Range();
  rango.setStart(nodo, desde);
  rango.setEnd(nodo, hasta);
  return rango;
};

export const rangosDe = (hilo, buscado) => (buscado ? textosDe(hilo).flatMap((nodo) => posicionesDe(nodo.data, buscado).map((posicion) => rangoDe(nodo, posicion))) : []);

export const marcar = (rangos, actual) => {
  CSS.highlights.set(TODAS, new Highlight(...rangos));
  CSS.highlights.set(LA_ACTUAL, new Highlight(...(actual ? [actual] : [])));
};

export const desmarcar = () => {
  CSS.highlights.delete(TODAS);
  CSS.highlights.delete(LA_ACTUAL);
};
