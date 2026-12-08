import { failed, json, readBody } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { categorizarIssue } from './ayudantes-categorizar.js';

export const rutaCategorizarIssue = (piezas) => async (req, res, [id], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    await categorizarIssue(piezas, quien, id, await readBody(req));
    return json(res, 200, { ok: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
