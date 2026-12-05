export const barrasDe = (semanas) => {
  const techo = Math.max(5, ...semanas.map((s) => s.sga + s.sisu));
  return semanas.map((s) => ({ ...s, total: s.sga + s.sisu, sgaPct: s.sga / techo * 100, sisuPct: s.sisu / techo * 100 }));
};

export const medido = (semanas) => semanas.some((s) => s.sga + s.sisu);

export const diaDe = (semana) => `${+semana.slice(8)}/${+semana.slice(5, 7)}`;

export const diaConCerosDe = (semana) => `${semana.slice(8)}/${semana.slice(5, 7)}`;
