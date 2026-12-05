import { OCUPADA } from './constantes.js';
import { borrar } from './ayudantes.js';

export const borrarHistorico = async (dependencias) => {
  dependencias.carga.ocupar(OCUPADA);
  try {
    return await borrar(dependencias);
  } finally {
    dependencias.carga.soltar();
  }
};
