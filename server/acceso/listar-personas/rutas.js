import { failed, json } from '../../shared/http.js';

export const rutaListarPersonas = (platform) => async (req, res, partes, who) => {
  try {
    return json(res, 200, { users: await platform.rpc(who.accessToken, 'platform_list_users') });
  } catch (error) {
    return failed(json, res, error);
  }
};
