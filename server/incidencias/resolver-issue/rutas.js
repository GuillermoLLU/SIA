import { failed, json, readBody } from '../../shared/http.js';
import { intentarEnBorradores } from '../compartido/borradores.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { conNotasDeSia } from '../compartido/con-notas-de-sia.js';
import { issueResoluble } from '../compartido/resoluble.js';
import { comprobarEnvio } from './ayudantes.js';
import { olvidarBorrador } from './ayudantes-borrador.js';
import { camposDeResolver } from './ayudantes-campos.js';

export const rutaResolverIssue = ({ foto, platform, borradores }) => async (req, res, [id], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const cuerpo = await readBody(req);
    const issue = await conNotasDeSia(platform, quien.accessToken, await issueResoluble({ foto, platform }, quien, id));
    comprobarEnvio(issue, camposDeResolver(cuerpo));
    intentarEnBorradores(borradores, (db) => olvidarBorrador(db, quien.user.id, id));
    return json(res, 200, { ok: true, sent: false });
  } catch (error) {
    return failed(json, res, error);
  }
};
