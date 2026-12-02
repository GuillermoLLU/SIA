import { ESPECIALES, NADA } from './constantes.js';

const patronDe = (buscado) => new RegExp(buscado.replace(ESPECIALES, '\\$&'), 'giu');

export const posicionesDe = (texto, buscado) => [...texto.matchAll(patronDe(buscado))].map(({ 0: hallado, index: desde }) => ({ desde, hasta: desde + hallado.length }));

export const enCirculo = (indice, total) => (total ? (indice + total) % total : -1);

export const cuentaDe = ({ buscado, indice, total }) => {
  if (!buscado) return '';
  return total ? `${indice + 1}/${total}` : NADA;
};

export const abreLaBusqueda = ({ metaKey, ctrlKey, altKey, key }) => (metaKey || ctrlKey) && !altKey && key.toLowerCase() === 'f';

export const aBuscar = (seleccion, escrito) => {
  const elegido = seleccion.trim();
  return elegido && !elegido.includes('\n') ? elegido : escrito;
};
