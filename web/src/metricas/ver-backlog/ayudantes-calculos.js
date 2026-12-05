import { AYUDAS_DE_SITUACION } from './constantes.js';

export const situaciones = (m) => AYUDAS_DE_SITUACION.map((tip, k) => ({ label: m.DIMS.sit.label(k), test: (i) => m.DIMS.sit.get(i) === k, f: `sit:${k}`, tip }));

export const edades = (m) => [0, 1, 2, 3, 4].map((k) => ({ label: m.DIMS.age.label(k), test: (i) => m.DIMS.age.get(i) === k, f: `age:${k}` }));

const mediaDeEdad = (m, l) => (l.length ? l.reduce((a, i) => a + m.SNAP - m.C.rep[i], 0) / l.length : null);

export const enBloques = (filas) => {
  const bloques = [];
  for (const r of filas) {
    if (r.head) bloques.push({ head: r.head, note: r.note, rows: [] });
    else bloques[bloques.length - 1].rows.push(r);
  }
  return bloques;
};

const menor = (a, b, igual) => (a == null || b == null || igual(a) === igual(b) ? -1 : a < b ? 0 : 1);

const deUnLado = (m, T, H, r) => (k) => {
  const l = r.test ? T[k].filter(r.test) : T[k];
  return { c: l.length / H[k], sh: T[k].length ? l.length / T[k].length : null, age: mediaDeEdad(m, l) };
};

export const celdasPendientes = (m, T, H, porPersona, r) => {
  const v = [0, 1].map(deUnLado(m, T, H, r));
  const principal = r.better ? (porPersona ? menor(v[0].c, v[1].c, (x) => Math.round(x * 10)) : menor(v[0].sh, v[1].sh, (x) => Math.round(x * 100))) : -1;
  const vieja = r.better || !r.test ? menor(v[0].age, v[1].age, (x) => Math.round(x / 60)) : -1;
  return { v, main: principal, old: vieja };
};

export const cifrasDelBacklog = (m, T, P, H, porPersona, dias) => ({
  part: (cumple) => [0, 1].map((k) => {
    const c = P[k].filter(cumple).length;
    return { n: P[k].length, v: porPersona ? c / H[k] : P[k].length ? c / P[k].length : null };
  }),
  stock: [0, 1].map((k) => ({ n: T[k].length, v: P[k].length / (T[k].length / dias) })),
});
