import { PEOR } from './constantes-reglas.js';

export const claramentePeor = (v, w, mejor) => {
  if (!mejor || v == null || w == null) return false;
  return (mejor === 'low' ? v > w * (1 + PEOR) : v < w * (1 - PEOR)) && (w > 1 || Math.abs(v - w) >= 0.01);
};
