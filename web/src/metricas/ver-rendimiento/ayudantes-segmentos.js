import { TRAMOS } from './constantes-tramos.js';

export const segmentos = (f) => TRAMOS.map(([nombre, k, tip, cls]) => ({ nombre, k, v: f[k] ?? 0, cls, tip })).filter((s) => s.v > 0);
