export const AHORA = 20000;
export const E = 131072;
export const COLUMNAS = {
  id: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  rep: [1000, 2000, 3000, 4000, 5000, 6000, 15000, 16000, 17000, 18000, 19000, 14000, 13000, 12000, 1500],
  res: [1060, 5000, 3500, 4500, 5500, 6500, -1, -1, -1, -1, -1, -1, -1, 0, 1600],
  fl: [0, E, E, E | 262144, E | 524288, E | 1048576, 0, E, E, E | 262144, E, 0, 0, 0, E],
  the: [-1, 30, -2, -1, 20, 20, -1, 100, -2, -1, -1, -1, -1, -1, -1],
  tes: [-1, 2000, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1],
  tcr: [-1, 970, -1, -1, 5, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1],
  tsr: [-1, -1, -1, -1, -1, -1, -1, 40, -1, -1, -1, -1, -1, -1, -1],
  hQ: [-1, 5, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1],
  hI: [-1, 15, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1],
  hPc: [-1, 0, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1],
  hPo: [-1, 10, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1],
  tA: [10, 0, 0, 0, 0, 0, 30, 0, 0, 0, 0, 20, 10, 0, 0],
  tI: [50, 0, 0, 0, 0, 0, 100, 0, 0, 0, 0, 200, 50, 0, 0],
  tPc: [0, 0, 0, 0, 0, 0, 50, 0, 0, 0, 0, 0, 300, 0, 0],
  tPv: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 0, 0, 0],
  tPo: [0, 0, 0, 0, 0, 0, 20, 0, 0, 0, 0, 0, 60, 0, 0],
  lm: [1060, 5000, 3500, 4500, 5500, 6500, 19000, 16000, 17000, 18000, 19000, -1, 19500, 0, 1600],
  mo: [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 3, 0, 1, 2],
  ce: [1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 1, 1, 1],
  pc: [1, 2, 0, 1, 1, 2, 1, 0, 2, 1, 1, 3, 0, 1, 2],
  su: ['100001 High ECOM - Etiqueta mal', 'Sin guion', 'C - Lento', 'D', 'E', 'F', 'G - Abierta', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O'],
  pr: Array(15).fill(1), st: Array(15).fill(1), rs: Array(15).fill(0), as: Array(15).fill(7), vn: Array(15).fill(0),
};
export const ABIERTAS = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0];
export const SITUACION = [9, 9, 9, 9, 9, 9, 0, 9, 9, 9, 9, 3, 4, 9, 9];
export const LADO = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0];
export const TODAS = Array.from({ length: 15 }, (_, i) => i);
export const NOMBRES = ['Indra', 'T-Systems'];
export const PROBLEMAS = ['Sin clasificar', 'Etiquetas', 'Impresoras', 'Lento'];
export const SIN_PROBLEMAS = { ...COLUMNAS, pc: undefined };
export const DIECISIETE = Array.from({ length: 17 }, (_, i) => i);
export const DIECISIETE_MODULOS = {
  ...Object.fromEntries(Object.entries(COLUMNAS).map(([k, v]) => [k, DIECISIETE.map(() => v[0])])),
  rep: DIECISIETE.map((i) => 1000 + i), res: DIECISIETE.map((i) => 1100 + i * 20), mo: DIECISIETE.map((i) => i + 1),
};
export const NINGUNA = Array(17).fill(0);
export const SIN_JIRA_NI_ESTADOS = { ...COLUMNAS, the: undefined, tes: undefined, tcr: undefined, tsr: undefined, hQ: undefined, lm: undefined };
export const JIRA_RESUELTO = { ...COLUMNAS, tes: COLUMNAS.tes.map((x, i) => (i === 7 ? 500 : x)) };
export const OTRAS_ESPERAS = SITUACION.map((x, i) => (i === 6 ? 5 : x));
export const EMPATES = {
  ...Object.fromEntries(Object.entries(COLUMNAS).map(([k, v]) => [k, [v[0], v[0], v[0], v[0]]])),
  rep: [0, 0, 0, 0], res: [100, 50, 50, 30], tA: [0, 0, 0, 0], tI: [0, 0, 0, 0], mo: [1, 2, 2, 3], pc: [1, 2, 3, 3],
};
export const CUATRO = [0, 1, 2, 3];
export const CUATRO_CERRADAS = [0, 0, 0, 0];
export const SIN_ESTADOS = { ...COLUMNAS, hQ: undefined };
export const SIN_TES_NI_TSR = { ...COLUMNAS, tes: undefined, tsr: undefined };
