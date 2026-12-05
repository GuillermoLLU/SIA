import { COLUMNAS, FILAS_POR_TANDA } from './constantes.js';

export const leerEntradas = async (base, contexto) => {
  const filas = [];
  let tanda;
  do {
    tanda = await base.from('context_entries').select(COLUMNAS).eq('context_id', contexto).order('id').range(filas.length, filas.length + FILAS_POR_TANDA - 1);
    if (tanda.error) return { error: tanda.error };
    filas.push(...tanda.data);
  } while (tanda.data.length === FILAS_POR_TANDA);
  return { data: filas };
};
