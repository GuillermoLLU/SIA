import { pintarSlas } from './ayudantes-pintar.js';

const abiertasDe = (m) => (dim) => m.rows(dim).filter((i) => m.OPEN[i]);

export const abiertasAhora = (t, selector) => {
  const { m } = t, { d0, d1 } = m.S, filasDe = abiertasDe(m);
  m.setPeriod(m.MIN_D, m.END_D);
  m.refilter();
  m.S.wideKeep = (i) => m.OPEN[i];
  try {
    return pintarSlas(t, filasDe(), selector, filasDe);
  } finally {
    m.S.wideKeep = null;
    m.setPeriod(d0, d1);
    m.refilter();
  }
};
