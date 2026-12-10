import { createHash, scryptSync } from 'node:crypto';
import { BYTES_DERIVADA } from './constantes.js';

export const derivar = (pin, sal) => scryptSync(pin, Buffer.from(sal, 'hex'), BYTES_DERIVADA);

export const huella = (token) => createHash('sha256').update(token).digest('hex');

export const esSesionViva = (sesion) => Boolean(sesion) && typeof sesion.hash === 'string' && typeof sesion.refreshToken === 'string' && Boolean(sesion.refreshToken) && sesion.expires > Date.now();
