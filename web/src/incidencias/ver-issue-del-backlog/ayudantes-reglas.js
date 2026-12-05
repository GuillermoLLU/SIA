import { LARGO_DE_LA_PRIMERA_LINEA } from './constantes.js';

export const primeraLinea = (texto) => {
  const linea = String(texto).trim().split('\n')[0];
  return linea.length > LARGO_DE_LA_PRIMERA_LINEA ? `${linea.slice(0, LARGO_DE_LA_PRIMERA_LINEA)}…` : linea;
};
