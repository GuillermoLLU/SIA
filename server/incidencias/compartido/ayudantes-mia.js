import { conEstado } from '../../shared/con-estado.js';
import { NO_ESTA_EN_LA_FOTO } from './constantes.js';
import { esMia } from './es-mia.js';

export const issueMia = async ({ foto, platform }, { user, accessToken }, id, verbo) => {
  const issue = foto.buscar(id);
  if (!issue) throw conEstado(404, NO_ESTA_EN_LA_FOTO);
  const cogidas = await platform.rpc(accessToken, 'platform_issue_claims');
  if (!esMia(issue, user, cogidas)) throw conEstado(403, `Solo puedes ${verbo} tus incidencias.`);
  return issue;
};
