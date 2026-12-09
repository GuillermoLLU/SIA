import { failed, json, readBody } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { diagnosticar } from './ayudantes.js';

// piezas: { foto, platform, enRemedy }
export const rutaDiagnosticarEscalado = (piezas) => async (req, res, [id], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    return json(res, 200, await diagnosticar(piezas, quien, id, await readBody(req)));
  } catch (error) {
    return failed(json, res, error);
  }
};
