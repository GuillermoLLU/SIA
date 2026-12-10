const dimensionesDe = (filtros) => [...new Set(filtros.filter(Boolean).flatMap((f) => f.split('|').map((x) => x.split(':')[0])))];

export const ensanchar = (m, filas, filtros) => m.widen(filas, dimensionesDe(filtros));
