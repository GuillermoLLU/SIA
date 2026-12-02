import { setTimeout as dormir } from 'node:timers/promises';
import { ESPERA_MS, SONDEO_MS } from './constantes.js';

export const sinRevisar = async () => [];

export const esperarA = async (condicion) => {
  const limite = Date.now() + ESPERA_MS;
  while (!condicion()) {
    if (Date.now() > limite) throw new Error('No llegó a pasar a tiempo.');
    await dormir(SONDEO_MS);
  }
};
