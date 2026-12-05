import { ALFABETO, LARGO_CLAVE } from './constantes.js';

export const claveFuerte = () => {
  const letras = [...crypto.getRandomValues(new Uint32Array(LARGO_CLAVE))].map((n) => ALFABETO[n % ALFABETO.length]).join('');
  return `${letras.slice(0, 5)}-${letras.slice(5)}`;
};
