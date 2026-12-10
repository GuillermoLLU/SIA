import { variablesClaras } from './ayudantes.js';
import { CLAVE_DEL_TEMA } from './constantes.js';

export const coloresParaImprimir = () => variablesClaras(localStorage.getItem(CLAVE_DEL_TEMA));
