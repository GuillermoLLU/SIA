import { failed, json, readBody } from '../../shared/http.js';
import { isUuid } from '../../shared/ids.js';
import { avisoDeClaves } from '../compartido/aviso-de-claves.js';
import { problemaRol, reglaDe } from './ayudantes.js';

export const rutaEditarRol = (platform, sincronizarClaves) => async (req, res, [, id], who) => {
  if (!isUuid(id)) return json(res, 404, { error: 'Ese rol no existe.' });
  try {
    const rol = (await readBody(req)) ?? {};
    const problema = problemaRol(rol);
    if (problema) return json(res, 400, { error: problema });
    await platform.rpc(who.accessToken, 'platform_save_role', { p_role: id, p_name: rol.name.trim(), p_views: rol.views, p_rule: reglaDe(rol.rule) });
    return json(res, 200, { ok: true, ...avisoDeClaves(await sincronizarClaves(who.accessToken, null)) });
  } catch (error) {
    return failed(json, res, error);
  }
};
