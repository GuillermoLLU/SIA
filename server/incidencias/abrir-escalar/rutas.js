import { failed, json } from '../../shared/http.js';
import { intentarEnBorradores } from '../compartido/borradores.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { issueEscalable } from '../compartido/escalable.js';
import { comprobarEscalar } from './ayudantes.js';
import { borradorDeEscalar } from './ayudantes-borrador.js';

export const rutaAbrirEscalar = ({ foto, platform, borradores }) => async (req, res, [id], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const issue = await issueEscalable({ foto, platform }, quien, id);
    const delEquipo = await platform.rpc(quien.accessToken, 'platform_issue_notes', { p_issue: id });
    return json(res, 200, { check: comprobarEscalar(issue, delEquipo), draft: intentarEnBorradores(borradores, (db) => borradorDeEscalar(db, quien.user.id, id)) });
  } catch (error) {
    return failed(json, res, error);
  }
};
