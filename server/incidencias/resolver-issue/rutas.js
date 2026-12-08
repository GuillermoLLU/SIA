import { failed, json, readBody } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { resolverIssue } from './ayudantes-resolver.js';

export const rutaResolverIssue = (piezas) => async (req, res, [id], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const cuerpo = await readBody(req);
    return json(res, 200, { ok: true, sent: true, note: true, ...await resolverIssue(piezas, quien, id, cuerpo) });
  } catch (error) {
    return failed(json, res, error);
  }
};
