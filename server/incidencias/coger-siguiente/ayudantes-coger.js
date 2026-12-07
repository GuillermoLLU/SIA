import { conEstado } from '../../shared/con-estado.js';
import { aSuNombre } from '../compartido/ayudantes-coger.js';
import { cola } from '../compartido/cola.js';
import { esMia } from '../compartido/es-mia.js';
import { paraSusOrigenes } from '../compartido/origen.js';
import { cargarReglas, reglaPorId } from '../compartido/reglas.js';
import { candidatasDe, puedeCoger } from './ayudantes.js';
import { TOPE } from './constantes.js';

// En Remedy pasa a su nombre; si Remedy no lo acepta, vuelve a la cola de SIA y llega su motivo
const aSuNombreEnRemedy = async ({ platform, enRemedy }, accessToken, issue, nombre) => {
  const valores = aSuNombre(issue, nombre);
  if (!valores) return;
  try {
    await enRemedy.cambiar(issue.id, valores);
  } catch (error) {
    await platform.rpc(accessToken, 'platform_release_issue', { p_issue: issue.id });
    throw conEstado(error.status || 503, `No se ha podido coger ${issue.id}: ${error.message}`);
  }
};

export const cogerSiguiente = async ({ foto, platform, enRemedy }, { user, accessToken }, ahora) => {
  const { issues } = foto.leer();
  const [cogidas, reglas] = await Promise.all([platform.rpc(accessToken, 'platform_issue_claims'), cargarReglas(platform, accessToken)]);
  if (!puedeCoger(issues.filter((issue) => esMia(issue, user, cogidas)))) throw conEstado(409, TOPE);
  const candidatas = cola(paraSusOrigenes(issues, user.groups), new Set(cogidas.map((cogida) => cogida.issue_id)), ahora, reglaPorId(reglas, user.rule).criteria);
  const id = (await platform.rpc(accessToken, 'platform_claim_next_issue', { p_candidates: candidatasDe(candidatas) })) || null;
  if (id) await aSuNombreEnRemedy({ platform, enRemedy }, accessToken, issues.find((issue) => issue.id === id), user.name);
  return id;
};
