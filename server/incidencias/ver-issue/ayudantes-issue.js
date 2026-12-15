import { familiaDe } from '../compartido/familia.js';
import { esNueva, quienLaTiene, delMismoCentro } from './ayudantes.js';
import { seguimiento } from './ayudantes-seguimiento.js';

export const issueEntera = async ({ foto, platform }, accessToken, issue) => {
  const [cogidas, movimientos, notas, enlaces] = await Promise.all([
    platform.rpc(accessToken, 'platform_issue_claims'),
    platform.rpc(accessToken, 'platform_issue_events', { p_issue: issue.id }),
    platform.rpc(accessToken, 'platform_issue_notes', { p_issue: issue.id }),
    platform.rpc(accessToken, 'platform_issue_links'),
  ]);
  const { issues } = foto.leer();
  const family = familiaDe(issue.id, issues, enlaces);
  return { issue: { ...issue, claimedBy: quienLaTiene(cogidas, issue.id) }, sameCenter: delMismoCentro(issues, issue), timeline: seguimiento(movimientos, notas), family, isNew: esNueva(issue, notas, family) };
};
