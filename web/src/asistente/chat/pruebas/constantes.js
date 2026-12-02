import { QUIEN_CHATEA } from '../../compartido/pruebas/constantes.js';

export const QUIEN_CHATEA_Y_MIRA = { ...QUIEN_CHATEA, views: ['chat', 'metrics'] };
export const TERMINA = ['salir'];
export const LOCAL = { id: 1, remoto: null, lanzado: false, pasivo: false, perdido: false, abriendo: false, caido: false };
