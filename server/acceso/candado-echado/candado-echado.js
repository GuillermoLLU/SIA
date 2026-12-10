import { TAPADA } from './constantes.js';

export const candadoEchado = (lock) => (lock.locked() ? TAPADA : null);
