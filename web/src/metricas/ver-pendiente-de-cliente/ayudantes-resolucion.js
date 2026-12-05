import { mttrDe } from '../compartido/ayudantes-mttr.js';

export const idmttrDe = (m, todas, grupo) => {
  const fuera = new Set(grupo), base = mttrDe(m, todas), resto = mttrDe(m, todas.filter((i) => !fuera.has(i)));
  return base.mttr == null || resto.mttr == null ? null : base.mttr - resto.mttr;
};
