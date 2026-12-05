export const horasDe = (m, i) => {
  if (m.C.res[i] >= 0) return Math.max(m.C.res[i] - m.C.rep[i], 0);
  return m.OPEN[i] ? Math.max(m.SNAP - m.C.rep[i], 0) : null;
};

export const mttrDe = (m, filas) => {
  const horas = filas.map((i) => horasDe(m, i)).filter((h) => h != null);
  return { mttr: horas.length ? horas.reduce((s, h) => s + h, 0) / horas.length : null, n: horas.length };
};

export const idmttr = (h, base) => (base.mttr == null ? null : (h - base.mttr) / base.n);

export const idmttrDe = (m, todas, grupo) => {
  const fuera = new Set(grupo), base = mttrDe(m, todas), resto = mttrDe(m, todas.filter((i) => !fuera.has(i)));
  return base.mttr == null || resto.mttr == null ? null : base.mttr - resto.mttr;
};
