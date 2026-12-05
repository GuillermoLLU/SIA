export const COLUMNAS = {
  mo: [1, 1, 2, 1, 0, 2],
  as: [7, 8, 7, 0, 7, 9],
  ce: [3, 0, 3, 4, 5, 3],
  tp: [1, 2, 1, 3, 2, 1],
  fl: [256, 0, 256, 0, 0, 512],
  res: [100, -1, 200, 300, 400, -1],
  rz: [1, 0, 2, 1, 0, 0],
  de: [5, 5, 5, 5, 5, 5],
};
export const ABIERTAS = [0, 1, 0, 0, 0, 1];
export const TODAS = [0, 1, 2, 3, 4, 5];
export const PRUEBA_DE_SALTOS = [0, 1, 9];
export const NOMBRES = ['Indra', 'T-Systems'];
export const EMPRESAS = [{ company: 0 }, { company: 1 }];
export const PERSONAS_Y_EMPRESA = [{ people: new Set([7]) }, { company: 0 }];
export const DOS_PERSONAS = [{ people: new Set([7]) }, { people: new Set([8]) }];
export const PERSONAS_SOLAS = [{ people: new Set([7]) }, null];
export const LADO = [0, 1, 0, 1, 0, 1];
export const MUCHAS = {
  mo: Array.from({ length: 26 }, (_, i) => i % 13), as: Array.from({ length: 26 }, (_, i) => (i < 13 ? 7 : 8)), ce: Array.from({ length: 26 }, (_, i) => i % 13), tp: Array.from({ length: 26 }, (_, i) => i % 13),
  fl: Array(26).fill(0), res: Array(26).fill(-1), rz: Array(26).fill(0), de: Array(26).fill(5),
};
export const LADO_DE_MUCHAS = Array.from({ length: 26 }, (_, i) => (i < 13 ? 0 : 1));
export const TODAS_LAS_MUCHAS = Array.from({ length: 26 }, (_, i) => i);
export const NINGUNA_ABIERTA = Array(26).fill(0);
