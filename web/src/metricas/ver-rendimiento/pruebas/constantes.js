import { DIA, HORA } from './constantes-calculos.js';

export const FILAS = [
  { rep: 9 * HORA, res: 15 * HORA, fa: HORA, aPc: 2 * HORA, ss: 0, sit: 6, age: 0, pr: 1, k3: 1, mo: 2 },
  { rep: DIA + 10 * HORA, res: 2 * DIA, fa: 30, aPv: 5 * HORA, ss: 1, sit: 6, age: 1, pr: 2, k3: 1, mo: 1, lado: 1 },
  { rep: 2 * DIA, open: 1, lm: 3 * DIA, fa: 2 * HORA, ss: 1, sit: 3, age: 2, pr: 2, k3: 2, mo: 1 },
  { rep: 5 * DIA + 23 * HORA, open: 1, ss: 0, sit: 1, age: 4, pr: 3, k3: 3, mo: 3, lado: 1 },
  { rep: 3 * DIA, open: 1, lm: 4 * DIA, fa: 10, ss: 1, sit: 5, age: 3, pr: 1, k3: 1, mo: 2 },
  { rep: 4 * DIA, res: 4 * DIA + 30, fa: 5, ss: 0, sit: 6, age: 0, pr: 1, k3: 2, mo: 1 },
];
export const SIN_OTRO = FILAS.filter((f) => f.sit !== 5);
export const MUCHOS_TIPOS = Array.from({ length: 15 }, (_, k) => ({ rep: k * 60, res: k * 60 + 30, fa: 10, k3: k % 14, mo: k % 3, ss: k % 2, sit: 6 }));
export const NINGUNA = [];
export const UN_LADO = [0];
export const EMPRESAS = [0, 1];
export const ELEGIDOS = { es: new Set([1]), sit: new Set([6]), pr: new Set([2]) };
export const ABIERTAS = { sit: new Set([0, 1, 2, 3, 4, 5]) };
export const PERIODO = [0, 7 * DIA];
export const SNAP = 6 * DIA;
