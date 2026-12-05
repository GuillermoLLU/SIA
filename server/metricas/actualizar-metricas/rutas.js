import { failed, json, readBody } from '../../shared/http.js';
import { actualizarMetricas } from './actualizar.js';

export const rutaActualizarMetricas = (dependencias) => async (req, res) => {
  try {
    return json(res, 200, await actualizarMetricas(dependencias, await readBody(req)));
  } catch (error) {
    return failed(json, res, error);
  }
};
