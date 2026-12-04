import { OCUPADA } from './constantes.js';

const borrar = async ({ carga, copia, repositorio }) => {
  carga.avanzar({ phase: 'clear', done: 0, total: repositorio.cuantas() });
  await repositorio.borrarTodo((done, total) => { carga.avanzar({ phase: 'clear', done, total }); });
  copia.quitar();
  return { cleared: true };
};

export const borrarHistorico = async (dependencias) => {
  dependencias.carga.ocupar(OCUPADA);
  try {
    return await borrar(dependencias);
  } finally {
    dependencias.carga.soltar();
  }
};
