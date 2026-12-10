import { GRUPO } from '../compartido/constantes.js';
import { FORMATO_DE_FECHA } from './constantes.js';
import { comprobarPeriodo, diaSiguiente } from './ayudantes.js';
import { plantilla } from './plantilla.js';

export const sqlDelPeriodo = ({ from, to }) => {
  comprobarPeriodo(from, to);
  return plantilla(`REPORTEDDATE >= TO_TIMESTAMP_NTZ('${from} 00:00:00.000', '${FORMATO_DE_FECHA}') AND REPORTEDDATE < TO_TIMESTAMP_NTZ('${diaSiguiente(to)} 00:00:00.000', '${FORMATO_DE_FECHA}') AND TRIM(ASSIGNEDGROUP) = '${GRUPO}'`);
};
