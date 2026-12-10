import { ASENTADO_MS } from '../compartido/constantes.js';
import { supuesto } from '../compartido/ayudantes-avance.js';
import { SUELE_TARDAR_S } from './constantes.js';

export const estimar = (p, faseMs) => {
  const msCada = p.done && faseMs >= ASENTADO_MS ? faseMs / p.done : null;
  if (msCada !== null) return { s: ((p.total - p.done) * msCada) / 1000, known: true };
  return { s: supuesto(SUELE_TARDAR_S, faseMs), known: false };
};
