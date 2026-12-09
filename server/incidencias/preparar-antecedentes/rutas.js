import { failed, json, readBody } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { ANTECEDENTES } from '../compartido/constantes-relaciones.js';
import { planDeRelacionar } from '../compartido/relaciones.js';

export const rutaPrepararAntecedentes = (piezas) => async (req, res, [id], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    return json(res, 200, await planDeRelacionar(piezas, quien, id, (await readBody(req)) ?? {}, ANTECEDENTES));
  } catch (error) {
    return failed(json, res, error);
  }
};
