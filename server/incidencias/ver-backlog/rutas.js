import { failed, json } from '../../shared/http.js';
import { verBacklog } from './ayudantes.js';

export const rutaVerBacklog = (piezas) => async (req, res, partes, quien, consulta) => {
  try {
    return json(res, 200, await verBacklog(piezas, quien, consulta.get('rule'), new Date()));
  } catch (error) {
    return failed(json, res, error);
  }
};
