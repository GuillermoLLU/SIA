import { familiaDe } from '../compartido/familia.js';
import { quienLaTiene } from './ayudantes.js';
import { seguimiento } from './ayudantes-seguimiento.js';

export const issueEntera = async ({ foto, platform }, accessToken, issue) => {
  const [cogidas, movimientos, notas] = await Promise.all([
    platform.rpc(accessToken, 'platform_issue_claims'),
    platform.rpc(accessToken, 'platform_issue_events', { p_issue: issue.id }),
    platform.rpc(accessToken, 'platform_issue_notes', { p_issue: issue.id }),
  ]);
  return { issue: { ...issue, claimedBy: quienLaTiene(cogidas, issue.id) }, timeline: seguimiento(movimientos, notas), family: familiaDe(issue.id, foto.leer().issues) };
};
