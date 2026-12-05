export const MES = 43200;
export const COLUMNAS = {
  rep: [50000, 60000, 70000, 86400, 100000, 108400, 120000, 125000, 47000, 52000, 95000, 123600],
  ip: [-1, -1, 5, -1, 3, -1, 2, 1, 4, 0, 6, -1],
  res: [55000, -1, 86400, -1, 104000, -1, 121000, 126000, 47500, -1, 99000, -1],
  pr: [1, 2, 1, 3, 2, 1, 4, 2, 1, 2, 3, 1],
  fl: [0, 2048, 512, 2048 | 4096, 0, 512, 64, 32 | 2048, 0, 0, 2048, 0],
  as: [1, 2, 1, 0, 2, 1, 3, 1, 2, 1, 2, 3],
  sit: [0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 1],
  ss: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
  tj: [[0], [2], [1], [0, 2], [1], [0], [2], [1], [0], [1], [2], [0]],
  ab: [0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1],
};
export const PLAZOS = [-1, 6400, 70000, -1, -1];
export const LADO = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1];
export const NOMBRES = ['Indra', 'T-Systems'];
export const PRIORIDADES = ['', 'Crítica', 'Alta', 'Media', 'Baja'];
export const UN_LADO = [{ company: 0 }, null];
export const EMPRESAS = [{ company: 0 }, { company: 1 }];
export const SIN_ABIERTAS = { ...COLUMNAS, ab: COLUMNAS.ab.map(() => 0) };
export const DESDE_EL_PRINCIPIO = [0, 3 * 43200];
export const RECIENTE = { ...COLUMNAS, res: COLUMNAS.res.map((r, i) => (i === 6 ? -1 : r)), ab: COLUMNAS.ab.map((_, i) => (i === 6 ? 1 : 0)) };
export const SOLO_RESUELTAS = { ...COLUMNAS, rep: [50000, 60000, 70000, 80000, 82000, 84000, 85000, 86000, 47000, 52000, 95000, 118000] };
export const MISMAS_ENTRANTES = { ...COLUMNAS, rep: COLUMNAS.rep.map((r, i) => (i === 6 ? 124000 : r)) };
export const SOLO_INDRA = [0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2];
export const DESDE_EL_SEGUNDO_MES = [2 * 43200, 3 * 43200 - 6000];
