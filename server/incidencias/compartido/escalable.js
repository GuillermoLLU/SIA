import { conEstado } from '../../shared/con-estado.js';
import { issueMia } from './ayudantes-mia.js';
import { ESCALABLES, YA_ESPERA } from './constantes.js';

export const issueEscalable = async (piezas, quien, id) => {
  const issue = await issueMia(piezas, quien, id, 'escalar');
  if (!ESCALABLES.has(issue.status)) throw conEstado(409, YA_ESPERA);
  return issue;
};
