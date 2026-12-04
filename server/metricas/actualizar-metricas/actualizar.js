import { OCUPADA } from './constantes.js';
import { actualizar } from './ayudantes-actualizar.js';

export const actualizarMetricas = async (dependencias, periodo) => {
  dependencias.carga.ocupar(OCUPADA);
  try {
    return await actualizar(dependencias, periodo);
  } finally {
    dependencias.carga.soltar();
  }
};
