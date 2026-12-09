import { failed, json } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { buscarAntecedentes } from './ayudantes-buscar.js';

export const rutaBuscarAntecedentes = (piezas) => async (req, res, [id], quien, consulta) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    return json(res, 200, await buscarAntecedentes(piezas, id, consulta));
  } catch (error) {
    return failed(json, res, error);
  }
};
