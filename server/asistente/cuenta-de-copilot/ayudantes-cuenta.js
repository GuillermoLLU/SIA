import { MODO_PROGRAMABLE } from '../compartido/constantes.js';
import { motivoDe } from '../compartido/motivo.js';
import { crearPeticiones } from './peticiones.js';
import { preguntarCuenta } from './preguntar.js';
import { estadoDe } from './reglas.js';

const preguntarA = async (proceso) => {
  try {
    const { cuenta, cupos } = await preguntarCuenta(crearPeticiones(proceso));
    return estadoDe(cuenta, cupos, Date.now());
  } finally {
    proceso.kill();
  }
};

export const verCuenta = async (lanzar) => {
  try {
    return await preguntarA(lanzar(MODO_PROGRAMABLE));
  } catch (error) {
    return { ok: false, loggedIn: false, error: motivoDe(error) };
  }
};
