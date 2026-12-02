import { motivoDe } from '../compartido/motivo.js';
import { A_DESTIEMPO, ARGUMENTOS, ESPERA_MS, SALUDO } from './constantes.js';
import { crearPeticiones } from './peticiones.js';

const sinRespuesta = () => new Promise((_, rechazar) => {
  setTimeout(() => rechazar(new Error(A_DESTIEMPO)), ESPERA_MS).unref();
});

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
