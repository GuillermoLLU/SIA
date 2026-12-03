import { failed, json } from '../../shared/http.js';
import { CRITERIOS } from '../compartido/constantes-criterios.js';
import { cargarReglas } from '../compartido/reglas.js';

export const rutaListarReglasDePriorizacion = (platform) => async (req, res, partes, { accessToken }) => {
  try {
    return json(res, 200, { criteria: CRITERIOS.map(({ id, label }) => ({ id, label })), rules: await cargarReglas(platform, accessToken) });
  } catch (error) {
    return failed(json, res, error);
  }
};
