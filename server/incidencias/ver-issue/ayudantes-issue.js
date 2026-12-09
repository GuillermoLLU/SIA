import { esMia } from '../compartido/es-mia.js';
import { conLasDelEquipo } from '../compartido/notas-del-equipo.js';
import { quienLaTiene } from './ayudantes.js';
import { relacionesDe } from './ayudantes-relaciones.js';
import { seguimiento } from './ayudantes-seguimiento.js';

export const issueEntera = async ({ foto, platform, lectura }, { user, accessToken }, issue) => {
  const [cogidas, movimientos, notas] = await Promise.all([
    platform.rpc(accessToken, 'platform_issue_claims'),
    platform.rpc(accessToken, 'platform_issue_events', { p_issue: issue.id }),
    platform.rpc(accessToken, 'platform_issue_notes', { p_issue: issue.id }),
  ]);
  const relations = await relacionesDe(lectura, conLasDelEquipo(issue, notas), foto.leer().issues, esMia(issue, user, cogidas));
  return { issue: { ...issue, claimedBy: quienLaTiene(cogidas, issue.id) }, relations, timeline: seguimiento(movimientos, notas) };
};
