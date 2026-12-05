export const AHORA = 10000;
export const COLUMNAS = {
  id: [1, 2, 3, 4, 5, 6, 7],
  rep: [1000, 2000, 9000, 3000, 500, 8000, 7000],
  res: [-1, -1, -1, -1, 4000, -1, -1],
  su: ['ECOM C1 - Etiqueta mal', 'Sin guion', 'ECOM C2 - No imprime', 'ECOM C3 - Lento', 'Cerrada', 'Proveedor', 'T-Systems - Caída'],
  pr: [1, 1, 2, 2, 1, 1, 1], st: [1, 1, 1, 1, 1, 1, 1], rs: [0, 0, 0, 0, 0, 0, 0], as: [7, 8, 7, 0, 7, 7, 9], ce: [3, 3, 4, 4, 3, 3, 5], mo: [1, 2, 1, 1, 2, 1, 1], vn: [0, 0, 0, 0, 0, 0, 0],
  tPc: [300, 0, 50, 10, 0, 0, 0],
  lm: [9900, 2000, 9940, -1, 4000, 8000, 7000],
  pn: [8000, -1, 9900, 9000, -1, -1, -1],
  pm: [1, 3, 2, 0, 0, 0, 5],
  nC: [2, 1, 1, 3, 0, 0, 1],
};
export const SITUACION = [4, 4, 4, 4, 0, 3, 4];
export const ABIERTAS = [1, 1, 1, 1, 0, 1, 1];
export const LADO = [0, 0, 0, 0, 0, 0, 1];
export const TODAS = [0, 1, 2, 3, 4, 5, 6];
export const MOTIVOS = ['Sin motivo', 'Pide información', 'Validar solución', 'Comunicar cierre', 'Decide el cliente', 'Otro'];
export const NOMBRES = ['Indra', 'T-Systems'];
export const SIN_NOTAS = { ...COLUMNAS, pn: undefined, pm: undefined, nC: undefined };
export const SIN_TIEMPOS = { ...COLUMNAS, tPc: undefined, lm: undefined };
export const SIN_RESOLUCION = { ...COLUMNAS, res: [-1, -1, -1, -1, -1, -1, -1] };
export const DOCE_MODULOS = {
  ...Object.fromEntries(Object.entries(COLUMNAS).map(([k, v]) => [k, Array.from({ length: 13 }, (_, i) => v[i % 4])])),
  rep: Array.from({ length: 13 }, (_, i) => 1000 + i * 100),
  mo: [1, 1, ...Array.from({ length: 11 }, (_, i) => i + 2)],
};
export const DOCE_SITUACION = Array(13).fill(4);
export const DOCE_ABIERTAS = Array(13).fill(1);
export const DOCE_LADO = Array(13).fill(0);
export const TRECE = Array.from({ length: 13 }, (_, i) => i);
export const SOLO_NOTAS = { ...COLUMNAS, pm: undefined, nC: undefined };
export const AL_LIMITE = {
  ...COLUMNAS,
  rep: [0, 2000, 0, 3000, 500, 8000, 7000],
  res: [-1, -1, 0, -1, 4000, -1, -1],
  lm: [0, 10000, 0, 10000, 4000, 8000, 7000],
  tPc: [0, 0, 0, 0, 0, 0, 0],
  pn: [0, 8560, -1, -1, -1, -1, -1],
};
export const AL_LIMITE_ABIERTAS = [1, 1, 0, 1, 0, 1, 1];
export const AL_LIMITE_SITUACION = [4, 4, 0, 4, 0, 3, 4];

