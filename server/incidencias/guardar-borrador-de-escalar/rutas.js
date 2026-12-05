import { failed, json, readBody } from '../../shared/http.js';
import { escribirEnBorradores } from '../compartido/borradores.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { issueEscalable } from '../compartido/escalable.js';
import { guardarEscalar } from './ayudantes.js';
import { camposDeEscalar } from './ayudantes-campos.js';

export const rutaGuardarBorradorDeEscalar = ({ foto, platform, borradores }) => async (req, res, [id], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const campos = camposDeEscalar(await readBody(req));
    await issueEscalable({ foto, platform }, quien, id);
    return json(res, 200, { at: escribirEnBorradores(borradores, (db) => guardarEscalar(db, quien.user.id, id, campos)) });
  } catch (error) {
    return failed(json, res, error);
  }
};
