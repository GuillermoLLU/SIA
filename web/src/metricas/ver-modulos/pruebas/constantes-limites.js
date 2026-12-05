export const DIECISEIS_MODULOS = {
  mo: Array.from({ length: 21 }, (_, i) => (i < 5 ? 1 : i - 3)),
  as: [7, 8, 9, 10, 7, ...Array(16).fill(7)],
  ce: Array(21).fill(3), fl: Array(21).fill(0), res: Array(21).fill(-1), rz: Array(21).fill(0), de: Array(21).fill(5),
};
export const VEINTIUNA = Array.from({ length: 21 }, (_, i) => i);
export const PROBLEMAS = {
  mo: [1, 1, 1, 1], as: [7, 7, 7, 7], ce: [3, 3, 0, 4], fl: [256, 0, 256 | 512, 512], res: [0, 20, 30, -1], rz: [2, 2, 0, 1], de: [5, 5, 5, 5],
};
export const SIN_RESOLVER = { ...PROBLEMAS, res: [-1, -1, -1, -1] };
export const OTRO_PROBLEMA = { ...PROBLEMAS, de: [5, 5, 6, 5] };
export const SIN_MOTIVO = { ...PROBLEMAS, rz: [0, 0, 0, 0] };
export const NINGUNA_ABIERTA = [0, 0, 0, 0];
