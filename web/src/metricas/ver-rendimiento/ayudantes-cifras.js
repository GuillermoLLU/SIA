import { idmttr } from '../compartido/ayudantes-mttr.js';
import { media, mediana, suma } from './ayudantes-estadistica.js';
import { mediasDeLaSemana } from './ayudantes-semana.js';
import { tramosDe } from './ayudantes-tramos.js';
import { TIEMPOS } from './constantes.js';

const conAlgo = (P, k) => P.map(([, x]) => x[k]).filter((v) => v > 0);

const porTiempo = (f) => Object.fromEntries(TIEMPOS.map((k) => [k, f(k)]));

const impacto = (m, P, base) => {
  const v = P.filter(([i]) => m.OPEN[i]).map(([, x]) => idmttr(x.ttr, base)).filter((x) => x != null);
  return v.length ? suma(v) : null;
};

export const cifrasDe = (m, lista, [d0, d1], resuelta) => {
  const tramos = tramosDe(m), P = lista.map((i) => [i, tramos(i)]).filter(([, x]) => x);
  const deMedia = (k) => media(P.map(([, x]) => x[k])), mttr = deMedia('ttr'), semana = mediasDeLaSemana(m, lista, d0, d1);
  return {
    n: lista.length, perWeekday: semana.weekday, perWeekend: semana.weekend,
    resolved: lista.length ? lista.filter(resuelta).length / lista.length : null,
    ...porTiempo(deMedia),
    med: { ...porTiempo((k) => mediana(conAlgo(P, k))), mttr: mediana(P.map(([, x]) => x.ttr)) },
    medN: { ...porTiempo((k) => conAlgo(P, k).length), ttr: P.length },
    mttr, idmttr: impacto(m, P, { mttr, n: P.length }),
  };
};
