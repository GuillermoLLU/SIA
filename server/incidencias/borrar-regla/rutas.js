import { failed, json } from '../../shared/http.js';
import { isUuid } from '../../shared/ids.js';
import { NO_ENCONTRADO } from '../compartido/constantes.js';

export const rutaBorrarRegla = (platform) => async (req, res, [, id], { accessToken }) => {
  if (!isUuid(id)) return json(res, 404, { error: NO_ENCONTRADO });
  try {
    await platform.rpc(accessToken, 'platform_delete_rule', { p_rule: id });
    return json(res, 200, { ok: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
