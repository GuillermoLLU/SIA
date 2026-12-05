import { columnasDe, filasDe, ladoDe } from './ayudantes-datos.js';

const TROZOS_DE_MEJORES = [[1, 0, 10, 10, 1, 1], [1, 1, 10, 30, 1, 1], [2, 0, 9, 10, 1, 1], [2, 1, 10, 50, 1, 1], [3, 0, 10, 10, 1, 1], [3, 1, 10, 10.2, 1, 1], [4, 0, 10, 10, 1, 1], [4, 1, 10, -1, 1, 1]];
const TROZOS_DE_POCAS_ALTAS = [[1, 0, 10, 10, 1, 1], [2, 0, 5, 10, 1, 1], [1, 1, 10, 10, 1, 1], [2, 1, 5, 500, 1, 1]];
const TROZOS_AL_REVES = [[2, 0, 10, 10, 1, 1], [2, 1, 9, 50, 1, 1]];
const TROZOS_DEL_MES_PEOR = [[1, 0, 35, 30, 1, 1], [1, 0, 35, 10, 2, 1]];
const TROZOS_DE_JUSTO_TREINTA = [[1, 0, 30, 30, 1, 1], [1, 0, 40, 10, 2, 1]];
const TROZOS_DE_LO_ESPERADO = [[1, 1, 5, 10, 1, 1], [1, 1, 5, 30, 1, 2], [1, 1, 1, -1, 1, 1], [1, 0, 2, 10, 1, 1], [1, 0, 2, 10, 1, 3], [2, 0, 1, 10, 1, 1], [0, 0, 1, 10, 1, 1], [1, 0, 1, -1, 1, 1]];
const TROZOS_DE_SIN_PRIORIDAD = [[1, 0, 1, 10, 1, 1], [1, 0, 1, 30, 1, 1], [0, 0, 8, 100, 1, 1]];
const TROZOS_CON_CUATRO = [[1, 1, 4, 10, 1, 1], ...TROZOS_DE_LO_ESPERADO.slice(1)];

export const MEJORES = { columnas: columnasDe(TROZOS_DE_MEJORES), lado: ladoDe(TROZOS_DE_MEJORES), filas: filasDe(TROZOS_DE_MEJORES) };
export const AL_REVES = { columnas: columnasDe(TROZOS_AL_REVES), lado: ladoDe(TROZOS_AL_REVES), filas: filasDe(TROZOS_AL_REVES) };
export const MES_PEOR = { columnas: columnasDe(TROZOS_DEL_MES_PEOR), lado: ladoDe(TROZOS_DEL_MES_PEOR), filas: filasDe(TROZOS_DEL_MES_PEOR) };
export const JUSTO_TREINTA = { columnas: columnasDe(TROZOS_DE_JUSTO_TREINTA), lado: ladoDe(TROZOS_DE_JUSTO_TREINTA), filas: filasDe(TROZOS_DE_JUSTO_TREINTA) };
export const LO_ESPERADO = { columnas: columnasDe(TROZOS_DE_LO_ESPERADO), lado: ladoDe(TROZOS_DE_LO_ESPERADO), filas: filasDe(TROZOS_DE_LO_ESPERADO) };
export const SIN_PRIORIDAD = { columnas: columnasDe(TROZOS_DE_SIN_PRIORIDAD), lado: ladoDe(TROZOS_DE_SIN_PRIORIDAD), filas: filasDe(TROZOS_DE_SIN_PRIORIDAD) };
export const CON_CUATRO = { columnas: columnasDe(TROZOS_CON_CUATRO), lado: ladoDe(TROZOS_CON_CUATRO), filas: filasDe(TROZOS_CON_CUATRO) };
export const TURNO_PEOR = { ...MES_PEOR, columnas: { ...MES_PEOR.columnas, tu: MES_PEOR.columnas.me.map((k) => k - 1) } };
export const TURNO_JUSTO_TREINTA = { ...JUSTO_TREINTA, columnas: { ...JUSTO_TREINTA.columnas, tu: JUSTO_TREINTA.columnas.me.map((k) => k - 1) } };
export const POCAS_ALTAS = { columnas: columnasDe(TROZOS_DE_POCAS_ALTAS), lado: ladoDe(TROZOS_DE_POCAS_ALTAS), filas: filasDe(TROZOS_DE_POCAS_ALTAS) };
