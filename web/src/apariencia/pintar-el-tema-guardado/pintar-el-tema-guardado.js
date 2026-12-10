import { coloresCompletos, leerColores } from './ayudantes.js';
import { pintarLasVariables } from './ayudantes-pintar.js';
import { CLAVE_DE_LOS_COLORES } from './constantes.js';

export const pintarElTemaGuardado = () => {
  const colores = leerColores(localStorage.getItem(CLAVE_DE_LOS_COLORES));
  if (coloresCompletos(colores)) pintarLasVariables(colores);
  else localStorage.removeItem(CLAVE_DE_LOS_COLORES);
};
