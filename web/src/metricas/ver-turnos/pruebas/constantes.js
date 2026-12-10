export const NOMBRES = ['Indra', 'T-Systems'];
export const COLUMNAS = {
  rep: [540, 840, 1380, 1440 + 600, 5 * 1440 + 600, 7 * 1440 + 480, 8 * 1440 + 1000, 9 * 1440 + 200],
  ip: [60, 200, -1, 30, 2900, 100, 400, -1],
  res: [720, 2000, -1, 1440 + 900, 7 * 1440 + 600, -1, 8 * 1440 + 1300, 9 * 1440 + 900],
  as: [1, 2, 1, 3, 2, 1, 4, 2],
  pr: [1, 2, 1, 2, 1, 2, 1, 2],
};
export const ABIERTAS = [0, 0, 1, 0, 0, 1, 0, 0];
export const SISTEMAS = [0, 1, 0, 1, 0, 0, 1, 0];
export const TIPOS = [0, 1, 2, 0, 3, 0, 1, 2];
export const LADO = [0, 0, 0, 1, 0, 1, 0, 1];
export const TODAS = [0, 1, 2, 3, 4, 5, 6, 7];
export const UN_LADO = [{ company: 0 }, null];
export const EMPRESAS = [{ company: 0 }, { company: 1 }];
export const UNA_PERSONA = [{ people: new Set([1]) }, { company: 0 }];
export const SOLO_SISU = { ss: new Set([0]) };
export const SOLO_SGA = { ss: new Set([1]) };
export const ELEGIDOS = { tu: new Set([1]), we: new Set([0]), dow: new Set([0]), hour: new Set([9]) };
export const TURNO_DE_SISU_ELEGIDO = { ss: new Set([0]), ts: new Set([1]) };
export const NINGUNA = [];
export const UN_FIN_DE_SEMANA = [5 * 1440, 7 * 1440];
export const ABIERTAS_DE_SISU = [2, 5];
export const SOLO_POR_LA_MANANA = [0];
export const IGUALES = [0, 1];
