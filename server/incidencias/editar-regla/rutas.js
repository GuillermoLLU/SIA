import { failed, json, readBody } from '../../shared/http.js';
import { isUuid } from '../../shared/ids.js';
import { NO_ENCONTRADO } from '../compartido/constantes.js';
import { problemaDeLaRegla } from './ayudantes-regla.js';

export const rutaEditarRegla = (platform) => async (req, res, [, id], { accessToken }) => {
  if (!isUuid(id)) return json(res, 404, { error: NO_ENCONTRADO });
  try {
    const cuerpo = (await readBody(req)) ?? {};
    const problema = problemaDeLaRegla(cuerpo);
    if (problema) return json(res, 400, { error: problema });
    return json(res, 200, { id: await platform.rpc(accessToken, 'platform_save_rule', { p_rule: id, p_name: cuerpo.name.trim(), p_criteria: cuerpo.criteria }) });
  } catch (error) {
    return failed(json, res, error);
  }
};
