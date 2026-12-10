import { failed, json } from '../../shared/http.js';

export const rutaVerMetricas = (copia) => async (req, res) => {
  try {
    return json(res, 200, { data: await copia.leer() });
  } catch (error) {
    return failed(json, res, error);
  }
};
