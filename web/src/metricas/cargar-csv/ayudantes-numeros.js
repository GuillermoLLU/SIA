import { BYTES_POR_MEGA } from './constantes.js';

export const megas = (bytes) => `${(bytes / BYTES_POR_MEGA).toLocaleString('es-ES', { maximumFractionDigits: 1 })} MB`;
