import { SIN_BASE, SIN_EXIGIRLA } from './constantes.js';

export const baseExigida = (base, parte) => (base || SIN_EXIGIRLA.includes(parte) ? null : SIN_BASE);
