import { FALLOS_DE_IA, IA_CON_FALLO, IA_OK, IA_SIN_REVISAR, MARCAS_DE_IA, RESUELTA_POR_LA_IA, REVISADA_OK, SIN_IA } from './constantes-ia.js';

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
