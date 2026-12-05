import { timingSafeEqual } from 'node:crypto';
import { FORMA_PIN, LARGO_PIN } from './constantes.js';
import { derivar } from './ayudantes.js';

export const esPin = (valor) => typeof valor === 'string' && FORMA_PIN.test(valor);

export const pinGuardable = (pin, sal) => ({ salt: sal, hash: derivar(pin, sal).toString('hex'), len: pin.length });

export const tienePin = (guardado) => Boolean(guardado.hash && guardado.salt && guardado.len === LARGO_PIN);

export const coincide = (guardado, pin) => {
  if (!tienePin(guardado)) return false;
  const probado = derivar(pin, guardado.salt);
  const esperado = Buffer.from(guardado.hash, 'hex');
  return probado.length === esperado.length && timingSafeEqual(probado, esperado);
};
