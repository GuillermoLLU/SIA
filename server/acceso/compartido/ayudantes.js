import { scryptSync } from 'node:crypto';
import { BYTES_DERIVADA } from './constantes.js';

export const derivar = (pin, sal) => scryptSync(pin, Buffer.from(sal, 'hex'), BYTES_DERIVADA);
