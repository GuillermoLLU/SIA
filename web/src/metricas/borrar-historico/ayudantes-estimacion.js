import { ASENTADO_MS, SUELE_TARDAR_S } from './constantes.js';

const supuesto = (ms) => Math.max(SUELE_TARDAR_S - ms / 1000, SUELE_TARDAR_S * 0.15);

export const estimar = (p, faseMs) => {
  const msCada = p.done && faseMs >= ASENTADO_MS ? faseMs / p.done : null;
  if (msCada !== null) return { s: ((p.total - p.done) * msCada) / 1000, known: true };
  return { s: supuesto(faseMs), known: false };
};

export const quedaTexto = (s) => {
  if (s < 10) return 'Casi está';
  if (s < 60) return `Quedan unos ${Math.ceil(s / 5) * 5} s`;
  const min = Math.round(s / 60);
  return min === 1 ? 'Queda un minuto, más o menos' : `Quedan unos ${min} min`;
};
