import { conEstado } from '../../shared/con-estado.js';
import { cola } from '../compartido/cola.js';
import { esMia } from '../compartido/es-mia.js';
import { paraSusOrigenes } from '../compartido/origen.js';
import { cargarReglas, reglaPorId } from '../compartido/reglas.js';
import { candidatasDe, puedeCoger } from './ayudantes.js';
import { TOPE } from './constantes.js';

export const cogerSiguiente = async ({ foto, platform }, { user, accessToken }, ahora) => {
  const { issues } = foto.leer();
  const [cogidas, reglas] = await Promise.all([platform.rpc(accessToken, 'platform_issue_claims'), cargarReglas(platform, accessToken)]);
  if (!puedeCoger(issues.filter((issue) => esMia(issue, user, cogidas)))) throw conEstado(409, TOPE);
  const candidatas = cola(paraSusOrigenes(issues, user.groups), new Set(cogidas.map((cogida) => cogida.issue_id)), ahora, reglaPorId(reglas, user.rule).criteria);
  return (await platform.rpc(accessToken, 'platform_claim_next_issue', { p_candidates: candidatasDe(candidatas) })) || null;
};
