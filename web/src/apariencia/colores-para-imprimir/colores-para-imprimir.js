import { CLAVE_DEL_TEMA } from '../compartido/constantes.js';
import { variablesClaras } from './ayudantes.js';

export const coloresParaImprimir = () => variablesClaras(localStorage.getItem(CLAVE_DEL_TEMA));
