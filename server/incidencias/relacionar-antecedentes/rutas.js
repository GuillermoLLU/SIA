import { failed, json, readBody } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { ANTECEDENTES } from '../compartido/constantes-relaciones.js';
import { relacionarEnRemedy } from '../compartido/relaciones.js';

// Relacionar en Remedy los antecedentes confirmados, en su grupo, con la nota [ANTECEDENTES]
export const rutaRelacionarAntecedentes = (piezas) => async (req, res, [id], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    return json(res, 200, (await relacionarEnRemedy(piezas, quien, id, (await readBody(req)) ?? {}, ANTECEDENTES)).hecho);
  } catch (error) {
    return failed(json, res, error);
  }
};
