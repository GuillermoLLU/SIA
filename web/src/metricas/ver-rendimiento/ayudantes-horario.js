import { DIA } from '../compartido/constantes-tiempo.js';
import { DESDE_LAS, DIAS_DE_TRABAJO, HASTA_LAS } from './constantes.js';

export const minutosDeTrabajo = (desde, hasta, dow0) => {
  let suma = 0;
  for (let d = Math.floor(desde / DIA); d * DIA < hasta; d++) {
    if (DIAS_DE_TRABAJO.includes((((dow0 + d) % 7) + 7) % 7)) suma += Math.max(0, Math.min(hasta, d * DIA + HASTA_LAS) - Math.max(desde, d * DIA + DESDE_LAS));
  }
  return suma;
};
