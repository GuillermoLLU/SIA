import { BOTON, TARJETA } from './constantes.js';

const ponerPlegada = (tarjeta, plegada) => {
  tarjeta.classList.toggle('folded', plegada);
  tarjeta.querySelector(BOTON).setAttribute('aria-expanded', String(!plegada));
};

export const alPulsar = (evento) => {
  const boton = evento.target.closest(BOTON);
  if (boton && evento.detail < 2) ponerPlegada(boton.closest(TARJETA), boton.getAttribute('aria-expanded') === 'true');
};

export const plegarEn = (raiz) => {
  const tarjeta = raiz.querySelector(TARJETA);
  if (tarjeta) ponerPlegada(tarjeta, true);
};
