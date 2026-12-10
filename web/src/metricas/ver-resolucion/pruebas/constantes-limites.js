export const SETENTA = Array.from({ length: 70 }, (_, i) => i);
export const UN_MES_PEOR = {
  tb: SETENTA.map((i) => (i < 35 ? 7 : 0)), fl: SETENTA.map(() => 0), mo: SETENTA.map((i) => 1 + (i % 2)), res: SETENTA.map((i) => (i < 35 ? 30000 : 50)),
  pr: SETENTA.map((i) => 1 + (i % 2)), tj: SETENTA.map(() => 0),
};
export const MESES_DEL_MES_PEOR = SETENTA.map((i) => (i < 35 ? 1 : 2));
export const TODO_DE_UN_LADO = SETENTA.map(() => 0);
export const CUARENTA = Array.from({ length: 40 }, (_, i) => i);
export const DIECISIETE_MODULOS = {
  tb: CUARENTA.map((i) => i % 4), fl: CUARENTA.map(() => 0), mo: CUARENTA.map((i) => (i < 34 ? 1 + (i % 17) : 1)), res: CUARENTA.map((i) => 100 + i * 10),
  pr: CUARENTA.map(() => 1), tj: CUARENTA.map(() => 0),
};
export const PERSONA_HASTA_EL_34 = CUARENTA.map((i) => (i < 34 ? 0 : 1));
export const PERSONA_SIN_RESUELTAS = { tb: [8, 8, 8, 0, 1, 2], fl: [0, 0, 0, 0, 0, 0], mo: [1, 2, 3, 1, 2, 3], res: [-1, -1, -1, 100, 200, 300], pr: [1, 1, 1, 1, 1, 1], tj: [0, 0, 0, 0, 0, 0] };
export const SEIS = [0, 1, 2, 3, 4, 5];
export const TRES_Y_TRES = [0, 0, 0, 1, 1, 1];
export const JUSTO_TREINTA = { ...UN_MES_PEOR, tb: SETENTA.map((i) => (i < 30 ? 7 : 0)), res: SETENTA.map((i) => (i < 30 ? 30000 : 50)) };
export const MESES_DE_TREINTA = SETENTA.map((i) => (i < 30 ? 1 : 2));
export const NUEVE = [0, 1, 2, 3, 4, 5, 6, 7, 8];
export const ORDEN_DE_MODULOS = { tb: NUEVE.map(() => 0), fl: NUEVE.map(() => 0), mo: [1, 1, 1, 2, 2, 2, 2, 2, 3], res: [100, 200, 300, 400, 500, 0, 0, 0, 900], pr: NUEVE.map(() => 1), tj: NUEVE.map(() => 0) };
export const CINCO_Y_CUATRO = [0, 0, 0, 0, 0, 1, 1, 1, 1];

