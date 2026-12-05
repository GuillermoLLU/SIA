import { failed, json } from '../../shared/http.js';

export const rutaListarRoles = (platform) => async (req, res, partes, who) => {
  try {
    return json(res, 200, { roles: await platform.rpc(who.accessToken, 'platform_list_roles') });
  } catch (error) {
    return failed(json, res, error);
  }
};
