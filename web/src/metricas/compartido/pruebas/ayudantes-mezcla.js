import { LADOS_DE_LA_MEZCLA } from './constantes-mezcla.js';

export const herramientasDeMezcla = (porPersona) => {
  const t = { anchos: [] };
  return Object.assign(t, {
    m: { perHead: () => porPersona, heads: (k) => [new Set([1, 2]), new Set([3])][k], NAMES: () => ['Indra', 'Ana'], S: { sides: [{ company: 0 }, { people: new Set([3]) }] },
      bySide: (filas) => [0, 1, 2].map((k) => filas.filter((i) => LADOS_DE_LA_MEZCLA[i] === k)), widen: (filas, dimensiones) => { t.anchos.push(dimensiones.join(',')); return filas; } },
    focusCls: (f) => (f === 'pr:1' ? 'mt-sel' : ''),
  });
};
