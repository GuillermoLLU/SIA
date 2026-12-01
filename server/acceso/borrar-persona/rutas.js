import { failed, json } from '../../shared/http.js';
import { isUuid } from '../../shared/ids.js';
import { NO_EXISTE } from './constantes.js';

export const rutaBorrarPersona = (platform, sincronizarClaves) => async (req, res, [id], who) => {
  if (!isUuid(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    await sincronizarClaves(who.accessToken, id, { drop: true });
    await platform.users(who.accessToken, { action: 'delete', id });
    return json(res, 200, { ok: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
