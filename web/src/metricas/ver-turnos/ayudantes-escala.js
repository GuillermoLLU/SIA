import { AIRE } from './constantes.js';

export const escalaDelDia = (series, { W, H, L, R, T, B }) => {
  const max = Math.max(1, ...series.flatMap((s) => s.v)) * AIRE, ancho = W - L - R, borde = (h) => L + h * ancho / 24;
  return { max, x: (h) => borde(h + 0.5), edge: borde, y: (v) => T + (H - T - B) * (1 - v / max), band: (desde, hasta) => ({ x: borde(desde), width: (hasta - desde) * ancho / 24 }) };
};
