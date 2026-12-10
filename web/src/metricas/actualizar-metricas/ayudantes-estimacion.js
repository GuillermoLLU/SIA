import { ASENTADO_MS } from '../compartido/constantes.js';
import { supuesto } from '../compartido/ayudantes-avance.js';
import { FASES } from './constantes.js';

export const faseDe = (p) => Math.max(0, FASES.findIndex((x) => x.id === p?.phase));

const detras = (fase) => FASES.slice(fase + 1).reduce((s, x) => s + x.usual, 0);

export const estimar = (p, faseMs) => {
  const fase = faseDe(p), resto = detras(fase), id = FASES[fase].id;
  if (id === 'download' && !p.total) return { s: resto, known: true };
  const msCada = (id === 'download' || id === 'compute') && p.done && faseMs >= ASENTADO_MS ? faseMs / p.done : null;
  if (msCada !== null) return { s: ((p.total - p.done) * msCada) / 1000 + resto, known: true };
  return { s: supuesto(FASES[fase].usual, faseMs) + resto, known: id === 'compute' };
};
