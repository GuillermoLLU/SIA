import { failed, json } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';

export const rutaDevolverALaCola = (platform) => async (req, res, [id], { accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    await platform.rpc(accessToken, 'platform_release_issue', { p_issue: id });
    return json(res, 200, { ok: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
