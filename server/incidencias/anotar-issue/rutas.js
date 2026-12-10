import { failed, json, readBody } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { notaNueva, problemaDeLaNota } from './ayudantes.js';

export const rutaAnotarIssue = (platform) => async (req, res, [id], { accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const cuerpo = (await readBody(req)) ?? {};
    const problema = problemaDeLaNota(cuerpo);
    if (problema) return json(res, 400, { error: problema });
    return json(res, 200, { id: await platform.rpc(accessToken, 'platform_add_issue_note', { p_issue: id, ...notaNueva(cuerpo) }) });
  } catch (error) {
    return failed(json, res, error);
  }
};
