import { duracion } from '../metricas/compartido/ayudantes-formato.js';

export const duracionConSigno = (v) => {
  if (v == null) return '—';
  const texto = duracion(Math.abs(v));
  return texto === '0 min' ? texto : `${v > 0 ? '+' : '−'}${texto}`;
};
