export const horasDe = (m, i) => {
  if (m.C.res[i] >= 0) return Math.max(m.C.res[i] - m.C.rep[i], 0);
  return m.OPEN[i] ? Math.max(m.SNAP - m.C.rep[i], 0) : null;
};

export const mttrDe = (m, filas) => {
  const horas = filas.map((i) => horasDe(m, i)).filter((h) => h != null);
  return { mttr: horas.length ? horas.reduce((s, h) => s + h, 0) / horas.length : null, n: horas.length };
};

export const idmttr = (h, base) => (h == null || base.mttr == null ? null : (h - base.mttr) / base.n);
