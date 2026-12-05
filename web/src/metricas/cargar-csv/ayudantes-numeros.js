import { BYTES_POR_MEGA, CIFRAS } from './constantes.js';

export const numero = (n) => CIFRAS.format(Math.round(n));

export const megas = (bytes) => `${(bytes / BYTES_POR_MEGA).toLocaleString('es-ES', { maximumFractionDigits: 1 })} MB`;
