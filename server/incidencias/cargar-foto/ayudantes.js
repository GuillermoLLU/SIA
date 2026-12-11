import { isCsvName } from '../../shared/csv.js';
import { DE_REMEDY, ELIGE_UN_CSV, YA_SE_CARGA } from './constantes.js';

// con Remedy conectado, la foto sale de él: un CSV no cambiaría nada de lo que se ve
export const problemaDeLaCarga = (nombre, enMarcha, conRemedy) => {
  if (!isCsvName(nombre)) return { estado: 400, error: ELIGE_UN_CSV };
  if (conRemedy) return { estado: 409, error: DE_REMEDY };
  return enMarcha ? { estado: 409, error: YA_SE_CARGA } : null;
};
