import { ASENTADO_MS, FASES } from './constantes.js';

export const faseDe = (p) => Math.max(0, FASES.findIndex((x) => x.id === p?.phase));

const detras = (fase) => FASES.slice(fase + 1).reduce((s, x) => s + x.usual, 0);

const supuesto = (usual, ms) => Math.max(usual - ms / 1000, usual * 0.15);

export const estimar = (p, phaseMs) => {
  const fase = faseDe(p), resto = detras(fase), id = FASES[fase].id;
  if (id === 'download' && !p.total) return { s: resto, known: true };
  const msCada = p.done && phaseMs >= ASENTADO_MS ? phaseMs / p.done : null;
  if (msCada !== null) return { s: ((p.total - p.done) * msCada) / 1000 + resto, known: true };
  return { s: supuesto(FASES[fase].usual, phaseMs) + resto, known: id === 'compute' };
};

export const quedaTexto = (s) => {
  if (s < 10) return 'Casi está';
  if (s < 60) return `Quedan unos ${Math.ceil(s / 5) * 5} s`;
  const min = Math.round(s / 60);
  return min === 1 ? 'Queda un minuto, más o menos' : `Quedan unos ${min} min`;
};
