import { acumular, desdeLaUltima, hastaEscalar, recuento, resultado } from './ayudantes-tramos.js';
import { ANTERIOR, ESCALADA, MAL_ESCALADA } from './constantes.js';

const porQueFuera = (C, i, the) => {
  if (the === ANTERIOR) return 'previous';
  return C.fl[i] & MAL_ESCALADA ? 'bad' : 'none';
};

const escaladoHastaHoy = (m, i, the) => {
  const tes = m.C.tes?.[i] ?? -1;
  return tes >= 0 ? tes : Math.max(m.SNAP - m.C.rep[i] - the, 0);
};

const escalada = (m, i, r) => {
  const the = m.C.the?.[i] ?? -1;
  if (the < 0) {
    r.out[porQueFuera(m.C, i, the)]++;
    return;
  }
  const antes = hastaEscalar(m.C, i, the);
  acumular(r.escd, [antes[0], antes[1], antes[2], antes[3] + escaladoHastaHoy(m, i, the), Math.max(m.C.tsr?.[i] ?? -1, 0)]);
  r.nEsc++;
};

export const tiempoDeUnaAbierta = (m, i) => {
  const C = m.C, desde = desdeLaUltima(m, i), sit = m.DIMS.sit.get(i);
  const trabajo = C.tI[i] + (sit === 0 ? desde : 0), centro = C.tPc[i] + (sit === 4 ? desde : 0);
  const tercero = C.tPv[i] + (sit === 3 ? desde : 0), otra = C.tPo[i] + (sit === 5 ? desde : 0);
  return [Math.max(m.SNAP - C.rep[i] - trabajo - centro - tercero - otra, C.tA[i]), trabajo, centro, tercero, otra];
};

const sinEscalar = (m, i, r) => {
  const [cola, trabajo, centro, tercero, otra] = tiempoDeUnaAbierta(m, i);
  acumular(r.plain, [cola, trabajo, centro, tercero + otra]);
  r.nPlain++;
};

export const fasesDeLasAbiertas = (m, filas) => {
  const r = recuento();
  for (const i of filas.filter((j) => m.OPEN[j])) {
    if (m.C.fl[i] & ESCALADA) escalada(m, i, r);
    else sinEscalar(m, i, r);
  }
  return resultado(r);
};
