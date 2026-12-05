import { LOS_QUE_MAS_LLEVAN, MAYOR, MODULOS_CON_DUENOS, PARTE_DE_LOS_DUENOS } from './constantes.js';

const cuantasLlevanLaParte = (personas, total) => {
  let suma = 0;
  return personas.findIndex((p) => (suma += p.n) >= PARTE_DE_LOS_DUENOS * total) + 1;
};

export const extraDeLosCentros = (m) => (ficha, filas) => {
  const modulos = m.group('mo', filas).filter((x) => x.k);
  ficha.top = modulos.length ? { label: m.DIMS.mo.label(modulos[0].k), share: modulos[0].n / filas.length } : null;
  ficha.mi = filas.filter((i) => m.C.fl[i] & MAYOR).length;
};

const comoSeCierra = (m, filas) => {
  const motivos = new Map();
  let resueltas = 0;
  for (const i of filas.filter((j) => !m.OPEN[j] && m.C.res[j] >= 0)) {
    resueltas++;
    if (m.C.rz[i]) motivos.set(m.C.rz[i], (motivos.get(m.C.rz[i]) || 0) + 1);
  }
  return { resueltas, motivos };
};

export const extraDeLosProblemas = (m) => (ficha, filas) => {
  const { resueltas, motivos } = comoSeCierra(m, filas);
  ficha.nce = new Set(filas.map((i) => m.C.ce[i]).filter(Boolean)).size;
  ficha.same = resueltas && filas.every((i) => m.C.de[i] === m.C.de[filas[0]]) ? Math.max(0, ...motivos.values()) / resueltas : null;
};

export const duenos = (m, filas) => m.group('mo', filas.filter((i) => m.C.as[i]), true).filter((x) => x.k).slice(0, MODULOS_CON_DUENOS).map((x) => {
  const personas = m.group('as', x.rows);
  return { k: x.k, n: x.n, people: personas.length, n80: cuantasLlevanLaParte(personas, x.n), top: personas.slice(0, LOS_QUE_MAS_LLEVAN).map((p) => ({ k: p.k, n: p.n })) };
});
