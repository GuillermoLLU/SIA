import { failed, json } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';
import { issueEntera } from './ayudantes-issue.js';

export const rutaVerIssue = (piezas) => async (req, res, [id], { accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    await piezas.foto.alDia();
    const issue = piezas.foto.buscar(id);
    if (!issue) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
    return json(res, 200, await issueEntera(piezas, accessToken, issue));
  } catch (error) {
    return failed(json, res, error);
  }
};
