export const TODAS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
export const COLUMNAS = {
  tb: [0, 1, 3, 4, 5, 6, 7, 8, 2, 4, 8, 6],
  fl: [0, 131072, 0, 0, 131072, 0, 0, 0, 131072, 0, 0, 0],
  mo: [1, 2, 1, 2, 3, 1, 0, 2, 1, 3, 2, 1],
  res: [100, 200, 900, 1500, 3000, 9000, 20000, -1, 300, 2000, -1, 12000],
  pr: [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2],
  tj: [0, 1, 2, 0, 1, 3, 0, 1, 0, 2, 1, 0],
};
export const MESES = [1, 1, 1, 2, 2, 2, 3, 3, 3, 3, 4, 4];
export const LADO = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1];
export const NOMBRES = ['Indra', 'T-Systems'];
export const TRAMOS_DE_TIEMPO = ['< 1 h', '1–4 h', '4–8 h', '8–24 h', '24–72 h', '72–168 h', '168–360 h', '> 360 h', 'Sin resolver'];
export const EMPRESAS = [{ company: 0 }, { company: 1 }];
export const PERSONA_Y_EQUIPO = [{ people: new Set([1]) }, { company: 0 }];
export const DOS_PERSONAS = [{ people: new Set([1]) }, { people: new Set([3]) }];
export const EQUIPO_Y_PERSONA = [{ company: 0 }, { people: new Set([3]) }];
export const PRIORIDADES = { 1: 'P1', 2: 'P2', 9: 'P9' };
