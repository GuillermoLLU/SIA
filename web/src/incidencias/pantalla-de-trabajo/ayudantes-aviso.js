import { CATEGORIZACION, SEGUIMIENTO } from './constantes.js';

// Seguimiento y Categorización se ponen al día cada vez que se enseñan
export const avisarAlEnsenar = (p, clave) => {
  if (clave === SEGUIMIENTO) p.alEnsenarSeguimiento();
  if (clave === CATEGORIZACION) p.alEnsenarCategorizacion();
};
