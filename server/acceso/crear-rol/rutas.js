import { failed, json, readBody } from '../../shared/http.js';
import { problemaRol, reglaDe } from './ayudantes.js';

export const rutaCrearRol = (platform) => async (req, res, partes, who) => {
  try {
    const rol = (await readBody(req)) ?? {};
    const problema = problemaRol(rol);
    if (problema) return json(res, 400, { error: problema });
    return json(res, 200, { id: await platform.rpc(who.accessToken, 'platform_save_role', { p_role: null, p_name: rol.name.trim(), p_views: rol.views, p_rule: reglaDe(rol.rule) }) });
  } catch (error) {
    return failed(json, res, error);
  }
};
