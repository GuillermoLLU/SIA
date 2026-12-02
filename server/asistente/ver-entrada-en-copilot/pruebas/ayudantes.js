import { setTimeout as dormir } from 'node:timers/promises';
import { ESPERA_MS, SONDEO_MS } from './constantes.js';

export const esperarA = async (condicion) => {
  const limite = Date.now() + ESPERA_MS;
  while (!await condicion()) {
    if (Date.now() > limite) throw new Error('no ha pasado a tiempo');
    await dormir(SONDEO_MS);
  }
};
