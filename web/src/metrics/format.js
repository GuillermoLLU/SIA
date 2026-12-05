import { duracion } from '../metricas/compartido/ayudantes-formato.js';
import { CIFRAS_CON_UNA } from '../metricas/compartido/constantes-formato.js';

export const decimal = (x) => CIFRAS_CON_UNA.format(x);

export const duracionConSigno = (v) => {
  if (v == null) return '—';
  const texto = duracion(Math.abs(v));
  return texto === '0 min' ? texto : `${v > 0 ? '+' : '−'}${texto}`;
};
