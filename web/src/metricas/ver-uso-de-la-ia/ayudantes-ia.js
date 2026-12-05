import { FALLOS_DE_IA, IA_CON_FALLO, IA_OK, IA_SIN_REVISAR, LOS_QUE_MAS, MARCAS_DE_IA, RESUELTA_POR_LA_IA, REVISADA_OK, SIN_IA } from './constantes.js';

export const tipoDeIa = (marcas) => {
  if (!(marcas & MARCAS_DE_IA)) return SIN_IA;
  if (marcas & FALLOS_DE_IA) return IA_CON_FALLO;
  return marcas & REVISADA_OK ? IA_OK : IA_SIN_REVISAR;
};

const contar = (C, i, cuenta) => {
  if (C.as[i]) cuenta.personas.add(C.as[i]);
  const tipo = tipoDeIa(C.fl[i]);
  if (tipo === SIN_IA) return;
  cuenta.ia++;
  if (C.as[i]) cuenta.usuarios.add(C.as[i]);
  if (C.fl[i] & RESUELTA_POR_LA_IA) cuenta.resueltas++;
  if (tipo === IA_OK) cuenta.ok++;
  if (tipo === IA_CON_FALLO) cuenta.fallo++;
};

export const cifrasDeIa = (filas, C) => {
  const cuenta = { ia: 0, resueltas: 0, ok: 0, fallo: 0, usuarios: new Set(), personas: new Set() };
  for (const i of filas) contar(C, i, cuenta);
  const { ia, ok, fallo } = cuenta, de = (v) => (ia ? v / ia : null);
  return { n: filas.length, ia, solved: cuenta.resueltas, ok, fail: fallo, unrev: ia - ok - fallo, users: cuenta.usuarios.size, people: cuenta.personas.size,
    share: filas.length ? ia / filas.length : null, okShare: de(ok), failShare: de(fallo), unrevShare: de(ia - ok - fallo) };
};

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
