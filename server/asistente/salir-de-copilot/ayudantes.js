import timers from 'node:timers/promises';
import { motivoDe } from '../compartido/motivo.js';
import { A_DESTIEMPO, ARGUMENTOS, ESPERA_MS, SALUDO } from './constantes.js';
import { crearPeticiones } from './peticiones.js';

const sinRespuesta = async () => {
  await timers.setTimeout(ESPERA_MS, undefined, { ref: false });
  throw new Error(A_DESTIEMPO);
};

const aTiempo = (respuesta) => Promise.race([respuesta, sinRespuesta()]);

const salirDe = async (proceso) => {
  try {
    const pedir = crearPeticiones(proceso);
    await aTiempo(pedir('initialize', SALUDO));
    await aTiempo(pedir('logout', {}));
    return { ok: true };
  } finally {
    proceso.kill();
  }
};

export const salirDeCopilot = async (lanzar) => {
  try {
    return await salirDe(lanzar(ARGUMENTOS));
  } catch (error) {
    return { ok: false, error: motivoDe(error) };
  }
};
