import { failed, json, readBody } from '../../shared/http.js';
import { isUuid } from '../../shared/ids.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { origenParaLaBase } from '../compartido/origen.js';
import { SIN_PERSONA } from './constantes.js';

export const rutaAsignarIssue = ({ foto, platform }) => async (req, res, [id], { accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const { to } = (await readBody(req)) ?? {};
    if (!isUuid(to)) return json(res, 400, { error: SIN_PERSONA });
    await platform.rpc(accessToken, 'platform_assign_issue', { p_issue: id, p_to: to, ...origenParaLaBase(foto, id) });
    return json(res, 200, { ok: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
