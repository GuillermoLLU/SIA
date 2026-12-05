const sumarAlGrupo = (grupos, k, tiempos) => {
  const grupo = grupos.get(k) || { k, n: 0, sum: [0, 0, 0, 0, 0] };
  tiempos.forEach((v, j) => { grupo.sum[j] += v; });
  grupo.n++;
  grupos.set(k, grupo);
};

const fichaDelGrupo = (x) => {
  const total = x.sum.reduce((a, b) => a + b, 0);
  return { k: x.k, n: x.n, total, mean: total / x.n, parts: x.sum.map((v) => v / x.n) };
};

export const tiemposPorGrupo = (m, filas, modo, columna) => {
  const grupos = new Map();
  for (const i of filas.filter((j) => modo.cuenta(m, j))) sumarAlGrupo(grupos, m.C[columna][i], modo.tiempo(m, i));
  const fichas = [...grupos.values()].map(fichaDelGrupo).sort((a, b) => b.total - a.total || b.n - a.n);
  return { rows: fichas, total: fichas.reduce((s, r) => s + r.total, 0), n: fichas.reduce((s, r) => s + r.n, 0) };
};

const sumarAlProblema = (problemas, m, i, tiempo) => {
  const k = m.C.pc[i], problema = problemas.get(k) || { k, n: 0, total: 0, mo: new Map() };
  problema.n++;
  problema.total += tiempo;
  problema.mo.set(m.C.mo[i], (problema.mo.get(m.C.mo[i]) || 0) + 1);
  problemas.set(k, problema);
};

const fichaDelProblema = (x) => ({ k: x.k, n: x.n, total: x.total, mean: x.total / x.n, modules: [...x.mo].sort((a, b) => b[1] - a[1]).slice(0, 3) });

export const tiemposPorProblema = (m, filas, modo) => {
  const problemas = new Map();
  for (const i of filas.filter((j) => modo.cuenta(m, j))) sumarAlProblema(problemas, m, i, modo.total(m, i));
  const fichas = [...problemas.values()].map(fichaDelProblema);
  return { rows: fichas.filter((r) => r.k).sort((a, b) => b.n - a.n || b.total - a.total), none: fichas.find((r) => !r.k) || null, n: fichas.reduce((s, r) => s + r.n, 0), total: fichas.reduce((s, r) => s + r.total, 0) };
};
