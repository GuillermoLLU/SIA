import { failed, json } from '../../shared/http.js';
import { reglasParaElegir } from './ayudantes.js';

export const rutaListarReglas = (platform) => async (req, res, partes, who) => {
  try {
    return json(res, 200, { rules: reglasParaElegir(await platform.rpc(who.accessToken, 'platform_list_rules')) });
  } catch (error) {
    return failed(json, res, error);
  }
};
