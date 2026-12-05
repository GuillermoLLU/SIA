import { conEstado } from '../../shared/con-estado.js';
import { issueMia } from './ayudantes-mia.js';
import { ABIERTAS, YA_RESUELTA } from './constantes.js';

export const issueResoluble = async (piezas, quien, id) => {
  const issue = await issueMia(piezas, quien, id, 'resolver');
  if (!ABIERTAS.has(issue.status)) throw conEstado(409, YA_RESUELTA);
  return issue;
};
