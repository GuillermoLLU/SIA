export const COLUMNAS = {
  rep: [100, 200, 300, 1000, 1600, 2500, 2600, 2700],
  res: [150, -1, 900, 1700, -1, 2550, -1, 2750],
  fl: [0, 2048, 512, 2048 | 4096, 0, 64, 32 | 2048, 0],
  as: [1, 2, 1, 0, 2, 1, 3, 0],
  pr: [1, 2, 1, 3, 2, 1, 4, 2],
};
export const LADO = [0, 0, 0, 0, 0, 0, 0, 1];
export const NOMBRES = ['Indra', 'T-Systems'];
export const IGUALES = { a: { label: 'Este mes', range: [1000, 2000] }, b: { label: 'El anterior', range: [0, 1000] } };
export const MAS_LARGO = { a: { label: 'Este año', range: [0, 3000] }, b: { label: 'Este mes', range: [2000, 3000] } };
export const MAS_CORTO = { a: { label: 'Este mes', range: [2000, 3000] }, b: { label: 'Este año', range: [0, 3000] } };
export const SIN_ANTERIOR = { a: { label: 'Este mes', range: [2000, 3000] }, b: { label: 'El anterior', range: null } };
export const VACIO = { a: { label: 'Nada', range: [5000, 6000] }, b: { label: 'Tampoco', range: [6000, 7000] } };
