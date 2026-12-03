import { isCsvName } from '../../shared/csv.js';
import { ELIGE_UN_CSV, YA_SE_CARGA } from './constantes.js';

export const problemaDeLaCarga = (nombre, enMarcha) => {
  if (!isCsvName(nombre)) return { estado: 400, error: ELIGE_UN_CSV };
  return enMarcha ? { estado: 409, error: YA_SE_CARGA } : null;
};
