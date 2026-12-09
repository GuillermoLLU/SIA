import { CLAVE_DE_LOS_COLORES } from '../compartido/constantes.js';
import { leerColores } from './ayudantes.js';
import { pintarLasVariables } from './ayudantes-pintar.js';

export const pintarElTemaGuardado = () => {
  const colores = leerColores(localStorage.getItem(CLAVE_DE_LOS_COLORES));
  if (colores) pintarLasVariables(colores);
  else localStorage.removeItem(CLAVE_DE_LOS_COLORES);
};
