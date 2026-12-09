export const NOMBRES = ['Indra', 'T-Systems'];
export const COLUMNAS = {
  id: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  rep: [100, 400, 300, 200, 500, 600, 700, 800, 900, 1000],
  res: [700, -1, 900, -1, 1500, -1, 1300, 1800, -1, 1900],
  the: [60, 50, -1, 40, 30, -1, 0, 100, 10, -1],
  tes: [300, -1, -1, -1, 2000, -1, 200, -1, 90, -1],
  tsr: [30, -1, -1, 15, -1, -1, 20, -1, 45, -1],
  fl: [1, 524288, 2097152, 0, 2097152, 2097152, 524288, 0, 2097152, 2097152],
  vp: [1, 2, 0, 1, 3, 2, 1, 2, 3, 0],
  vk: [5, 6, 0, 7, 8, 0, 9, 10, 0, 0],
  su: ['SGA 1 - No imprime', 'SGA 2 - Caja', 'Sin guion', 'SGA 4 - Etiqueta', 'SGA 5 - Báscula', 'SGA 6 - Datáfono', 'SGA 7 - Precio', 'SGA 8 - Stock', 'SGA 9 - Red', 'SGA 10 - Pantalla'],
  pr: [1, 2, 1, 2, 1, 2, 1, 2, 1, 2],
  as: [1, 2, 0, 1, 2, 1, 2, 1, 2, 1],
  ce: [1, 2, 3, 1, 2, 3, 1, 2, 3, 1],
  vn: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0],
  mo: [1, 1, 2, 2, 3, 3, 1, 2, 3, 1],
  sit: [0, 3, 0, 3, 0, 3, 0, 0, 2, 0],
  mb: [0, 0, 1, 0, 2, -1, 0, 0, 1, -3],
  esc: [1, 1, 1, 1, 1, 1, 1, 0, 1, 1],
};
export const ABIERTAS = [0, 1, 0, 1, 0, 1, 0, 0, 1, 0];
export const TODAS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
export const DEL_PERIODO = [0, 1, 2, 3, 4, 5, 6, 7];
export const UN_LADO = [{ company: 0 }, null];
export const EMPRESAS = [{ company: 0 }, { company: 1 }];
export const NUEVE_PROYECTOS = { ...COLUMNAS, vp: [1, 2, 3, 4, 5, 6, 7, 8, 9, 9], res: COLUMNAS.res.map(() => 1900), esc: COLUMNAS.esc.map(() => 1) };
export const NINGUNA_ABIERTA = ABIERTAS.map(() => 0);
export const NINGUNA = [];
export const SIN_TIEMPOS_DE_JIRA = { ...COLUMNAS, the: COLUMNAS.the.map(() => -1), tes: COLUMNAS.tes.map(() => -1), res: COLUMNAS.res.map((r, i) => (i === 0 ? 100 : r)) };
export const POCO_TIEMPO_DE_JIRA = { ...COLUMNAS, the: COLUMNAS.the.map((x, i) => [1, x, x, x, -1, x, 0][i] ?? x) };
