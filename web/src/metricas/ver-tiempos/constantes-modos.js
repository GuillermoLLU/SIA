import { fasesDeLasAbiertas, tiempoDeUnaAbierta } from './ayudantes-abiertas.js';
import { fasesDeLasResueltas, tiempoDeUnaResuelta } from './ayudantes-resueltas.js';
import { NOTA_DE_LAS_ABIERTAS, NOTA_DE_LAS_RESUELTAS } from './constantes.js';

export const ABIERTAS = {
  ahora: true, nombre: 'abiertas', Nombre: 'Abiertas', nada: 'Nada abierto', nota: NOTA_DE_LAS_ABIERTAS, media: 'Lo que llevan abiertas, de media.',
  cuenta: (m, i) => m.OPEN[i], tiempo: tiempoDeUnaAbierta, total: (m, i) => m.SNAP - m.C.rep[i], fases: fasesDeLasAbiertas,
};
export const RESUELTAS = {
  ahora: false, nombre: 'resueltas', Nombre: 'Resueltas', nada: 'Nada resuelto', nota: NOTA_DE_LAS_RESUELTAS, media: 'Su tiempo de resolución medio.',
  cuenta: (m, i) => m.C.res[i] >= 0 && !m.OPEN[i], tiempo: tiempoDeUnaResuelta, total: (m, i) => Math.max(m.C.res[i] - m.C.rep[i], 0), fases: fasesDeLasResueltas,
};
