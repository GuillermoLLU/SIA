import { LAS_QUE_MAS } from './constantes.js';

export const barrasPorAntiguedad = (m, lista) => [0, 1, 2, 3, 4].map((k) => ({ label: m.DIMS.age.label(k), v: lista.filter((i) => m.DIMS.age.get(i) === k).length, f: `age:${k}` }));

export const barrasPorPrioridad = (m, lista) => m.PRIOS.map((p) => ({ label: m.DIMS.pr.label(p), v: lista.filter((i) => m.C.pr[i] === p).length, f: `pr:${p}` }));

export const cuantasEnEstado = (m, l) => (p) => l.filter((i) => p.sits.includes(m.DIMS.sit.get(i))).length;

const cuantasDeCadaUna = (m, dim, lista) => {
  const cuenta = new Map();
  for (const i of lista) {
    const k = m.DIMS[dim].get(i);
    cuenta.set(k, (cuenta.get(k) || 0) + 1);
  }
  return [...cuenta];
};

export const barrasDeLasQueMas = (m, dim, lista) => cuantasDeCadaUna(m, dim, lista).sort((a, b) => b[1] - a[1]).slice(0, LAS_QUE_MAS).map(([k, v]) => ({ label: m.DIMS[dim].label(k), v, f: `${dim}:${k}` }));
