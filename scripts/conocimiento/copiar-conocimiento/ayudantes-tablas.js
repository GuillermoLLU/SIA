import { FILAS_POR_ALTA, FILAS_POR_TANDA } from './constantes.js';

export const leer = async (base, tabla, columnas, orden = ['id']) => {
  const filas = [];
  let tanda;
  do {
    const consulta = orden.reduce((pedida, columna) => pedida.order(columna), base.from(tabla).select(columnas));
    tanda = await consulta.range(filas.length, filas.length + FILAS_POR_TANDA - 1);
    if (tanda.error) throw new Error(`leyendo ${tabla}: ${tanda.error.message}`);
    filas.push(...tanda.data);
  } while (tanda.data.length === FILAS_POR_TANDA);
  return filas;
};

export const insertar = async (base, tabla, filas) => {
  for (let desde = 0; desde < filas.length; desde += FILAS_POR_ALTA) {
    const { error } = await base.from(tabla).insert(filas.slice(desde, desde + FILAS_POR_ALTA));
    if (error) throw new Error(`insertando en ${tabla}: ${error.message}`);
  }
};

export const insertarConIds = async (base, tabla, filas) => {
  const ids = new Map();
  for (const { id, ...datos } of filas) {
    const { data, error } = await base.from(tabla).insert(datos).select('id').single();
    if (error) throw new Error(`insertando en ${tabla}: ${error.message}`);
    ids.set(id, data.id);
  }
  return ids;
};

export const exigirVacia = async (base) => {
  const { count, error } = await base.from('projects').select('*', { count: 'exact', head: true });
  if (error) throw new Error(`el destino no responde (¿tablas creadas?): ${error.message}`);
  if (count) throw new Error(`el destino ya tiene proyectos (${count}); vacíalo antes de volver a copiar`);
};
