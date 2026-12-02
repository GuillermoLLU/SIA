import { failed, json } from '../../shared/http.js';
import { leerBase } from './ayudantes.js';

export const rutaVerBase = (platform) => async (req, res, partes, who) => {
  try {
    return json(res, 200, { base: await leerBase(platform, who.accessToken) });
  } catch (error) {
    return failed(json, res, error);
  }
};
