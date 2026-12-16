import { cierreDe, quienLaTiene, delMismoCentro } from './ayudantes.js';
import { seguimiento } from './ayudantes-seguimiento.js';

export const issueEntera = async ({ foto, platform }, accessToken, issue) => {
  const [cogidas, movimientos, notas, cierres] = await Promise.all([
    platform.rpc(accessToken, 'platform_issue_claims'),
    platform.rpc(accessToken, 'platform_issue_events', { p_issue: issue.id }),
    platform.rpc(accessToken, 'platform_issue_notes', { p_issue: issue.id }),
    platform.rpc(accessToken, 'platform_issue_closing', { p_issue: issue.id }),
  ]);
  return { issue: { ...issue, claimedBy: quienLaTiene(cogidas, issue.id), closing: cierreDe(cierres) }, sameCenter: delMismoCentro(foto.leer().issues, issue), timeline: seguimiento(movimientos, notas) };
};
