import { OCUPADA } from './constantes.js';
import { cargar } from './ayudantes.js';

export const cargarCsv = async (dependencias, trozos, nombre, bytes) => {
  dependencias.carga.ocupar(OCUPADA);
  try {
    return await cargar(dependencias, trozos, nombre, bytes);
  } finally {
    dependencias.carga.soltar();
  }
};
