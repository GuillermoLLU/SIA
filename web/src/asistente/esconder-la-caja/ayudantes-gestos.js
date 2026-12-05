import { cercaDeLaCaja, siguiente } from './ayudantes-reglas.js';

const pasarA = (e, estado) => {
  e.estado = estado;
  e.casa.classList.toggle('tucked', estado.escondida);
};

export const mostrar = (e) => pasarA(e, { ...e.estado, escondida: false });

export const medir = ({ casa, muelle }) => casa.style.setProperty('--dock-h', `${muelle.offsetHeight}px`);

export const alDesplazar = (e) => {
  const { scrollTop } = e.hilo;
  pasarA(e, siguiente(e.estado, { paso: scrollTop - e.desde, alFinal: e.alFinal() }));
  e.desde = scrollTop;
};

export const alMover = (e, { clientY }) => {
  if (cercaDeLaCaja({ y: clientY, abajo: e.casa.getBoundingClientRect().bottom, alto: e.muelle.offsetHeight })) mostrar(e);
};

export const alEnfocar = (e, { target }) => {
  if (e.muelle.contains(target)) mostrar(e);
};
