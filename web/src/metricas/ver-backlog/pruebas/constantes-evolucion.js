import { COLUMNAS, MES } from './constantes.js';

export const DESDE_ENERO = { BASE: Date.UTC(2026, 0, 1), S: { d0: 0 } };
export const HERRAMIENTAS_DE_ENERO = { m: DESDE_ENERO, dayTicks: (m, n) => [{ k: 0, label: `días ${n}`, sub: null }] };
export const TRES_INCIDENCIAS = { C: { rep: [100, 99800, 3 * 1440 + 10], res: [1440 + 5, -1, 3 * 1440 + 20], lm: [-1, -1, -1] }, OPEN: [0, 1, 0] };
export const CANCELADA = { C: { rep: [100, 200], res: [-1, -1], lm: [2 * 1440 + 1, -1] }, OPEN: [0, 0] };
export const RESUELTA_AL_EMPEZAR = { C: { rep: [0], res: [0], lm: [2000] }, OPEN: [0] };
export const PERIODO_DE_62_DIAS = [0, 62 * 1440];
export const TODOS_DEL_EQUIPO = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
export const PERIODO_LARGO = [0, 70 * 1440];
export const PERIODO_CORTO = [2 * 43200, 2 * 43200 + 5 * 1440];
export const UNA_PERSONA = [{ people: new Set([1]) }, null];
export const UN_DIA_ABIERTA = { ...COLUMNAS, rep: COLUMNAS.rep.map((r, i) => (i ? 3 * MES + 1 : 2 * MES + 1.5 * 1440)), res: COLUMNAS.res.map((r, i) => (i ? -1 : 2 * MES + 2.2 * 1440)), ab: COLUMNAS.ab.map((a, i) => (i ? 1 : 0)) };
export const PERIODO_DE_TRES_DIAS = [2 * MES, 2 * MES + 3 * 1440];
export const PERIODO_DE_DOS_DIAS = [2 * MES, 2 * MES + 2 * 1440];
export const PERIODO_DE_UN_DIA = [2 * MES, 2 * MES + 1440];
export const PERIODO_DE_63_DIAS = [0, 63 * 1440];
export const PERIODO_DE_700_DIAS = [0, 700 * 1440];
export const FIN_LEJANO = 800 * 1440;
export const LADO_DE_MUCHAS = Array.from({ length: 26 }, (_, i) => (i < 13 ? 0 : 1));
export const MUCHAS = {
  id: Array.from({ length: 26 }, (_, i) => 100 + i), rep: Array.from({ length: 26 }, (_, i) => 2 * MES + 1000 + i * 100), ip: Array(26).fill(-1), res: Array(26).fill(-1), lm: Array(26).fill(2 * MES + 30000),
  pr: Array.from({ length: 26 }, (_, i) => (i % 2) + 1), fl: Array(26).fill(0), as: Array.from({ length: 26 }, (_, i) => (i % 4) + 1), st: Array(26).fill(0), vt: Array.from({ length: 26 }, (_, i) => i + 1),
  su: Array.from({ length: 26 }, (_, i) => `Caso ${i}`), sit: Array(26).fill(0), age: Array(26).fill(0), ss: Array.from({ length: 26 }, (_, i) => i % 2), tj: Array.from({ length: 26 }, () => [0]),
  mo: Array.from({ length: 26 }, (_, i) => i % 13), ce: Array.from({ length: 26 }, (_, i) => i % 13), vp: Array.from({ length: 26 }, (_, i) => (i % 13) + 1), ab: Array(26).fill(1),
};
