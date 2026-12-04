import { SELLO } from './constantes-repositorio.js';

const selloDe = (texto) => SELLO.exec(texto || '')?.[0] || '';

export const decidir = (guardada, fila) => {
  if (!guardada) return 'insert';
  const llega = selloDe(fila.LASTMODIFIEDDATE), tiene = selloDe(guardada.LASTMODIFIEDDATE);
  if (llega < tiene) return 'keep';
  return Object.keys(fila).some((columna) => (guardada[columna] || '') !== fila[columna]) ? 'update' : 'same';
};
