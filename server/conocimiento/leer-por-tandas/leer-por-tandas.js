import { FILAS_POR_TANDA } from './constantes.js';

export const leerPorTandas = async (consulta) => {
  const filas = [];
  let tanda;
  do {
    tanda = await consulta().range(filas.length, filas.length + FILAS_POR_TANDA - 1);
    if (tanda.error) return { data: null, error: tanda.error };
    filas.push(...tanda.data);
  } while (tanda.data.length === FILAS_POR_TANDA);
  return { data: filas, error: null };
};
