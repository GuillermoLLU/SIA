import { filaHtml } from './ayudantes-vista.js';
import { TITULO_DE_DESPLEGABLE } from './constantes.js';

const nodoDe = (e, fila, nueva) => {
  const nodo = document.createElement('div');
  nodo.className = nueva ? 'cv-row cv-new' : 'cv-row';
  nodo.dataset.id = fila.id;
  nodo.innerHTML = filaHtml(e, fila);
  return nodo;
};

const desplegarComo = (antes, nodo) => {
  const abiertos = [...antes.querySelectorAll('details')].map(({ open }) => open);
  for (const [indice, plegado] of nodo.querySelectorAll('details').entries()) plegado.open = Boolean(abiertos[indice]);
};

const puestaDe = (e, fila) => {
  const firma = JSON.stringify(fila);
  const antes = e.puestas.get(fila.id);
  if (antes?.firma === firma) return antes;
  const nodo = nodoDe(e, fila, !antes);
  if (antes) {
    desplegarComo(antes.nodo, nodo);
    antes.nodo.replaceWith(nodo);
  }
  return { nodo, firma, fila };
};

const colocar = ({ casa }, nodo, indice) => {
  if (casa.children[indice] !== nodo) casa.insertBefore(nodo, casa.children[indice] ?? null);
};

export const pintar = (e, filas) => {
  e.puestas = new Map(filas.map((fila) => [fila.id, puestaDe(e, fila)]));
  for (const [indice, { nodo }] of [...e.puestas.values()].entries()) colocar(e, nodo, indice);
  for (const sobra of [...e.casa.children].slice(e.puestas.size)) sobra.remove();
};

export const alPulsar = (e, evento) => {
  if (evento.detail > 1 && evento.target.closest(TITULO_DE_DESPLEGABLE)) return evento.preventDefault();
  const id = evento.target.closest('.cv-row')?.dataset.id;
  const fila = e.puestas.get(id)?.fila;
  e.tarjetas[fila?.tipo]?.alPulsar(evento.target, fila);
};
