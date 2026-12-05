import { E } from './constantes.js';

export const AL_LIMITE = {
  id: [1, 2, 3, 4], rep: [0, 1000, 2000, 3000], res: [500, -1, -1, 500], fl: [E, E, 0, 0],
  the: [0, 0, -1, -1], tes: [100, 0, -1, -1], tcr: [10, -1, -1, -1], tsr: [-1, 5, -1, -1],
  hQ: [0, -1, -1, -1], hI: [5, -1, -1, -1], hPc: [1, -1, -1, -1], hPo: [2, -1, -1, -1],
  tA: [0, 0, 0, 0], tI: [0, 0, 0, 0], tPc: [0, 0, 0, 0], tPv: [0, 0, 0, 0], tPo: [0, 0, 0, 0], lm: [500, 1000, 0, 3000],
  mo: [1, 1, 1, 1], ce: [1, 1, 1, 1], pc: [1, 1, 1, 1], su: ['A', 'B', 'C', 'D'], pr: [1, 1, 1, 1], st: [1, 1, 1, 1], rs: [0, 0, 0, 0], as: [7, 7, 7, 7], vn: [0, 0, 0, 0],
};
export const AL_LIMITE_ABIERTAS = [0, 1, 1, 1];
export const AL_LIMITE_SITUACION = [9, 9, 0, 0];
export const AL_LIMITE_FILAS = [0, 1, 2, 3];
export const AL_LIMITE_LADO = [0, 0, 0, 0];
export const NADIE_FUERA = { previous: 0, bad: 0, jiraOpen: 0, early: 0, none: 0 };
export const JUSTO_VISIBLE = [920, 80, 0, 0];
