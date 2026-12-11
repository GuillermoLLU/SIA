import { failed, json } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { pasarAMiMesa } from './ayudantes-pasar.js';

export const rutaPasarAMiMesa = (piezas) => async (req, res, [id], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    await pasarAMiMesa(piezas, quien, id);
    return json(res, 200, { ok: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
