import { intentarEnBorradores } from '../compartido/borradores.js';
import { issueEscalable } from '../compartido/escalable.js';
import { conLasDelEquipo } from '../compartido/notas-del-equipo.js';
import { comprobarEnvio } from './ayudantes.js';
import { olvidarBorrador } from './ayudantes-borrador.js';
import { camposDeEscalar } from './ayudantes-campos.js';
import { escalarDeNuevo, unirATicket } from './ayudantes-escalar.js';

// Confirmar Escalar o Unir: se comprueba otra vez (con las notas de SIA), se hace y el borrador deja de hacer falta.
// piezas: { foto, platform, borradores, enRemedy, lectura, jira, jiraComenta, ahora }
export const escalarIssue = async (piezas, quien, id, cuerpo) => {
  const escalable = await issueEscalable(piezas, quien, id);
  const notas = await piezas.platform.rpc(quien.accessToken, 'platform_issue_notes', { p_issue: id });
  const issue = conLasDelEquipo(escalable, notas);
  const campos = camposDeEscalar(cuerpo);
  comprobarEnvio(issue, campos);
  const hecho = campos.mode === 'link' ? await unirATicket(piezas, quien, issue, campos) : await escalarDeNuevo(piezas, quien, issue, notas, campos, piezas.ahora());
  intentarEnBorradores(piezas.borradores, (db) => olvidarBorrador(db, quien.user.id, id));
  return hecho;
};
