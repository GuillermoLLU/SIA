import { failed, json } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { anotarSinRecurrencia } from './ayudantes.js';

export const rutaAnotarSinRecurrencia = (piezas) => async (req, res, [id], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    return json(res, 200, await anotarSinRecurrencia(piezas, quien, id));
  } catch (error) {
    return failed(json, res, error);
  }
};
