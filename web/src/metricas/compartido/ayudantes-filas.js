import { enEspanol } from './ayudantes-formato.js';
import { TARJETAS } from './constantes-tarjetas.js';

export const filasPorPrioridad = (m) => m.PRIOS.map((p) => [enEspanol(m.DI.prio[p]), (i) => m.C.pr[i] === p, `pr:${p}`]);

export const filasPorTarjeta = (m) => TARJETAS.map((tarjeta, k) => [tarjeta, (i) => m.DIMS.tj.get(i).includes(k), `tj:${k}`]);

export const mesesComoFilas = (m) => Array.from({ length: m.S.to - m.S.from + 1 }, (_, j) => m.S.from + j)
  .map((k) => [`${m.monthName(k)}${k === m.LASTM ? '*' : ''}`, (i) => m.MONTH[i] === k, `month:${k}`]);

export const losQueMas = (m, dim, filas0, n) => {
  const filas = m.widen(filas0, [dim]), { get, label } = m.DIMS[dim], grupos = m.group(dim, filas), primeros = grupos.slice(0, n), claves = new Set(primeros.map((x) => x.k));
  const lineas = primeros.map((x) => ({ label: label(x.k), test: (i) => get(i) === x.k, f: `${dim}:${x.k}` }));
  return grupos.length > n ? [...lineas, { label: `Resto (${grupos.length - n})`, test: (i) => !claves.has(get(i)) }] : lineas;
};
