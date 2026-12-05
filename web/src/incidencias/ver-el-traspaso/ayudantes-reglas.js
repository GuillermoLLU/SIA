import { MARGEN, SEPARACION } from './constantes.js';

export const dondeVa = (ancla, caja, ventana) => {
  const encima = ancla.top - SEPARACION - caja.height >= MARGEN;
  const top = encima ? ancla.top - SEPARACION - caja.height : ancla.bottom + SEPARACION;
  const centrada = ancla.left + ancla.width / 2 - caja.width / 2;
  const left = Math.min(Math.max(centrada, MARGEN), Math.max(ventana.width - caja.width - MARGEN, MARGEN));
  return { top, left };
};
