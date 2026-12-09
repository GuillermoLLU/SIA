import { ponerLaSabana } from './ayudantes-sabana.js';
import { seleccionDeEscalados } from './ayudantes-seleccion.js';
import { pintarEscalados } from './ayudantes-vista.js';

export const pestanaDeEscalados = (t, A, nota) => {
  const seleccion = seleccionDeEscalados(t, A);
  ponerLaSabana(t, seleccion);
  return pintarEscalados(t, A, seleccion, nota);
};
