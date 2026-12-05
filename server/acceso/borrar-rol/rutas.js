import { failed, json } from '../../shared/http.js';
import { isUuid } from '../../shared/ids.js';

export const rutaBorrarRol = (platform) => async (req, res, [, id], who) => {
  if (!isUuid(id)) return json(res, 404, { error: 'Ese rol no existe.' });
  try {
    await platform.rpc(who.accessToken, 'platform_delete_role', { p_role: id });
    return json(res, 200, { ok: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
