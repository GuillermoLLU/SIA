import { quienLaTiene, delMismoCentro } from './ayudantes.js';
import { suJira } from './ayudantes-jira.js';
import { seguimiento } from './ayudantes-seguimiento.js';

export const issueEntera = async ({ foto, platform, visto }, accessToken, issue) => {
  const [cogidas, movimientos, notas] = await Promise.all([
    platform.rpc(accessToken, 'platform_issue_claims'),
    platform.rpc(accessToken, 'platform_issue_events', { p_issue: issue.id }),
    platform.rpc(accessToken, 'platform_issue_notes', { p_issue: issue.id }),
  ]);
  return { issue: { ...issue, claimedBy: quienLaTiene(cogidas, issue.id), ...suJira(issue, visto.estados) }, sameCenter: delMismoCentro(foto.leer().issues, issue), timeline: seguimiento(movimientos, notas) };
};
