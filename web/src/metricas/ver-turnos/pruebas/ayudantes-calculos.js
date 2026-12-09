import { INSTANTES, LUNES, TIPOS, TRABAJO_POR_TIPO } from './constantes-calculos.js';

export const reloj = (min) => {
  const d = new Date(LUNES + min * 6e4);
  return [(d.getUTCDay() + 6) % 7, d.getUTCHours()];
};

export const modeloDeSisu = (filas) => ({
  clock: reloj, BASE: LUNES, SNAP: 30 * 1440, S: { d0: 0, d1: 7 * 1440 }, OPEN: filas.map((r) => r.open || 0),
  C: { rep: filas.map((r) => r.rep), ip: filas.map((r) => r.ip ?? -1), res: filas.map((r) => r.res ?? -1), as: filas.map((r) => r.as ?? 1) },
  stats: (l) => ({ sla: l.length ? l.length / 10 : null }),
});

export const modeloDeTipos = () => ({
  STYPE: TIPOS, clock: reloj, shiftWork: () => TRABAJO_POR_TIPO, stats: (l) => ({ n: l.length, sla: l.length / 10 }),
  carry: (l) => [0, 1, 2, 3, 4, 5].map((k) => [l.length, k, 0, l.length > 1 ? 1 : 0]),
});

export const instante = (i) => INSTANTES[i];

export const modeloDeVista = (comparando, sistemas) => ({ CMP: () => comparando, S: { f: sistemas ? { ss: new Set(sistemas) } : {} } });

export const herramientasDeCelda = (comparando) => ({ m: { CMP: () => comparando, CO: () => [1] }, ch: { diff: (a, b) => `${a.n}/${b.n}` } });
