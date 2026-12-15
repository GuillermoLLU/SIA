import { intentarEnBorradores } from '../compartido/borradores.js';
import { quienLaTiene, delMismoCentro } from './ayudantes.js';
import { categoriaDeCierre } from './ayudantes-cierre.js';
import { seguimiento } from './ayudantes-seguimiento.js';

export const issueEntera = async ({ foto, platform, borradores }, accessToken, issue) => {
  const [cogidas, movimientos, notas] = await Promise.all([
    platform.rpc(accessToken, 'platform_issue_claims'),
    platform.rpc(accessToken, 'platform_issue_events', { p_issue: issue.id }),
    platform.rpc(accessToken, 'platform_issue_notes', { p_issue: issue.id }),
  ]);
  const closing = intentarEnBorradores(borradores, (db) => categoriaDeCierre(db, issue.id));
  return { issue: { ...issue, claimedBy: quienLaTiene(cogidas, issue.id), closing }, sameCenter: delMismoCentro(foto.leer().issues, issue), timeline: seguimiento(movimientos, notas) };
};
