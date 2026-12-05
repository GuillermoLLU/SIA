import { failed, json, readBody } from '../../shared/http.js';
import { problemaDeLaRegla } from './ayudantes-regla.js';

export const rutaCrearRegla = (platform) => async (req, res, partes, { accessToken }) => {
  try {
    const cuerpo = (await readBody(req)) ?? {};
    const problema = problemaDeLaRegla(cuerpo);
    if (problema) return json(res, 400, { error: problema });
    return json(res, 200, { id: await platform.rpc(accessToken, 'platform_save_rule', { p_rule: null, p_name: cuerpo.name.trim(), p_criteria: cuerpo.criteria }) });
  } catch (error) {
    return failed(json, res, error);
  }
};
