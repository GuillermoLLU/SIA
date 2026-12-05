import { DIA } from '../compartido/constantes-tiempo.js';

const finDe = (m, i) => {
  const { C, OPEN } = m;
  if (C.res[i] >= 0) return C.res[i];
  if (OPEN[i]) return Infinity;
  return C.lm[i] >= 0 ? C.lm[i] : C.rep[i];
};

export const backlogDeCadaDia = (m, filas, d0, n) => {
  const cambios = new Int32Array(n + 1), dia = (minuto) => Math.min(Math.max(Math.floor((minuto - d0) / DIA), 0), n);
  for (const i of filas) {
    const fin = finDe(m, i), a = dia(m.C.rep[i]), b = fin === Infinity ? n : dia(fin);
    if (a < b) { cambios[a]++; cambios[b]--; }
  }
  const dias = new Array(n);
  for (let j = 0, acumulado = 0; j < n; j++) dias[j] = (acumulado += cambios[j]);
  return dias;
};

export const tendencia = (v) => {
  const n = v.length;
  if (n < 2) return { a: v[0] ?? 0, b: 0 };
  const mx = (n - 1) / 2, my = v.reduce((s, y) => s + y, 0) / n;
  let sxy = 0, sxx = 0;
  v.forEach((y, x) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; });
  const b = sxy / sxx;
  return { a: my - b * mx, b };
};
