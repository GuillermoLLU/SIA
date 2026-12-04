import { failed, json } from '../../shared/http.js';
import { borrarHistorico } from './borrar-historico.js';

export const rutaBorrarHistorico = (dependencias) => async (req, res) => {
  try {
    return json(res, 200, await borrarHistorico(dependencias));
  } catch (error) {
    return failed(json, res, error);
  }
};
