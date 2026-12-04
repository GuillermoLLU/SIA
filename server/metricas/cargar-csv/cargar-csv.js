import { OCUPADA } from './constantes.js';
import { delGrupo, guardarElCsv } from './ayudantes.js';

const cargar = async (dependencias, trozos, nombre, bytes) => {
  const cuentas = await guardarElCsv(dependencias, trozos, nombre, bytes);
  const calculo = dependencias.carga.avanzar({ phase: 'compute', done: 0, total: delGrupo(dependencias.repositorio) });
  const datos = await dependencias.copia.publicar(nombre, () => { calculo.done++; });
  return { meta: datos.meta, counts: cuentas };
};

export const cargarCsv = async (dependencias, trozos, nombre, bytes) => {
  dependencias.carga.ocupar(OCUPADA);
  try {
    return await cargar(dependencias, trozos, nombre, bytes);
  } finally {
    dependencias.carga.soltar();
  }
};
