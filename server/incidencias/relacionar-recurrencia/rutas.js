import { failed, json, readBody } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { RECURRENCIA } from '../compartido/constantes-relaciones.js';
import { loQueSigue, relacionarEnRemedy } from '../compartido/relaciones.js';

// Relacionar en Remedy lo confirmado, con la nota [RECURRENCIA], y lo que toca después (los antecedentes)
export const rutaRelacionarRecurrencia = (piezas) => async (req, res, [id], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const { issue, hecho } = await relacionarEnRemedy(piezas, quien, id, (await readBody(req)) ?? {}, RECURRENCIA);
    return json(res, 200, { ...hecho, next: await loQueSigue(piezas.lectura, issue) });
  } catch (error) {
    return failed(json, res, error);
  }
};
