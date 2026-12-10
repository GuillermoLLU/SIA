export const enLaCorona = (t) => (i) => (t.m.OPEN[i] ? t.m.C.rep[i] < t.m.S.d1 : t.solved(i) && t.m.C.res[i] >= t.m.S.d0 && t.m.C.res[i] < t.m.S.d1);

export const abiertaAhora = (m) => (i) => m.OPEN[i] && m.C.rep[i] < m.S.d1;

export const porLado = (m, sd, filas) => sd.of(m.bySide(filas));

export const recibidas = (m, sd, filas, dimensiones) => porLado(m, sd, m.widen(filas, dimensiones));

export const deHoy = (m, sd, dimensiones, queda) => porLado(m, sd, m.widen(m.today().filter(queda), dimensiones, { now: true, keep: queda }));

export const periodoDeEntrada = (m) => [m.S.d0, Math.min(m.S.d1, m.END_D)];

export const estaElegido = (m, f) => f.split('|').every((x) => m.isSel(x.split(':')[0], +x.split(':')[1]));
