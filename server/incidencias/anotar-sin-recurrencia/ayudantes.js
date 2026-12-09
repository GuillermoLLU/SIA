import { conEstado } from '../../shared/con-estado.js';
import { hijasDe, nombresDeCentros, notaSinRecurrencia } from '../compartido/ayudantes-relaciones.js';
import { RECURRENCIA } from '../compartido/constantes-relaciones.js';
import { dejarNotaDeSia } from '../compartido/nota-de-sia.js';
import { issueMiaConNotas, loQueSigue } from '../compartido/relaciones.js';
import { YA_RELACIONADA } from './constantes.js';

// «Sin recurrencia», solo en una sin relacionar: la nota [RECURRENCIA] que dice que no hay otras abiertas del mismo
// problema por los filtros del método → { id, remedy, warning?, next }, con lo que toca después (los antecedentes)
export const anotarSinRecurrencia = async (piezas, quien, id) => {
  const issue = await issueMiaConNotas(piezas, quien, id, 'anotar la recurrencia de');
  if (issue.parent || hijasDe(issue).length) throw conEstado(409, YA_RELACIONADA);
  const nota = await dejarNotaDeSia(piezas, quien.accessToken, id, RECURRENCIA, notaSinRecurrencia(issue, nombresDeCentros(piezas.foto.leer().issues)));
  return { ...nota, next: await loQueSigue(piezas.lectura, issue) };
};
