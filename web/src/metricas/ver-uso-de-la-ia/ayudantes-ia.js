import { tipoDeIa } from '../compartido/ayudantes-ia.js';
import { SIN_IA } from '../compartido/constantes-ia.js';
import { LOS_QUE_MAS } from './constantes.js';

const conIa = (m, i) => tipoDeIa(m.C.fl[i]) !== SIN_IA;

const parteConIaDelMes = (m, filas, mes) => {
  const delMes = filas.filter((i) => m.MONTH[i] === mes);
  return delMes.length ? delMes.filter((i) => conIa(m, i)).length / delMes.length : null;
};

export const mesesDeIa = (m, filas) => {
  const meses = Array.from({ length: m.S.to - m.S.from + 1 }, (_, j) => m.S.from + j), completos = meses.filter(m.fullMonth);
  return { last: completos.slice(-2).reverse().map((k) => ({ k, share: parteConIaDelMes(m, filas, k) })), first: meses.find((k) => filas.some((i) => m.MONTH[i] === k && conIa(m, i))) };
};

export const losQueMas = (m, filas, dim, todos) => {
  const grupos = m.group(dim, filas.filter((i) => conIa(m, i) && m.DIMS[dim].get(i))), n = grupos.reduce((t, x) => t + x.n, 0);
  return { count: grupos.length, all: todos, share: todos ? grupos.length / todos : 0, top: grupos.slice(0, LOS_QUE_MAS).map((x) => ({ k: x.k, n: x.n, p: x.n / n })) };
};

export const parte = (filas, cumple) => (filas.length ? filas.filter(cumple).length / filas.length : 0);
