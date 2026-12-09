import { segmentos } from './ayudantes-segmentos.js';
import { CLASES_DE_TIEMPO } from './constantes.js';
import { TRAMOS } from './constantes-tramos.js';

export const todas = (F) => F;

export const susMedianas = (F) => F.med;

export const sumaDeTramos = (b) => b.seg.reduce((a, s) => a + s.v, 0);

export const totalDeLaMediana = (b) => b.ttr ?? 0;

const barra = (modo, kind, e) => ([j, ...F]) => {
  const f = modo.cifras(F[e]), b = { j, kind, n: F[e].n, seg: segmentos(f), ttr: f.mttr, cnt: F[e].medN };
  return { ...b, total: modo.total(b) };
};

export const barrasDeTiempo = (G, modo) => CLASES_DE_TIEMPO.flatMap((kind, e) => G.map(barra(modo, kind, e)));

export const escalaDeTiempo = (barras) => Math.max(1, ...barras.map((b) => b.total), ...barras.map(sumaDeTramos));

export const tramosQueHay = (barras) => {
  const hay = new Set(barras.flatMap((b) => b.seg.map((s) => s.nombre)));
  return TRAMOS.filter(([nombre]) => hay.has(nombre));
};
