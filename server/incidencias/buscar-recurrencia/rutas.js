import { failed, json } from '../../shared/http.js';
import { candidatasDe } from '../compartido/candidatas.js';
import { ID_DE_ISSUE, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';

export const rutaBuscarRecurrencia = ({ foto, platform }) => async (req, res, [id], { accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  const issue = foto.buscar(id);
  if (!issue) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
  try {
    const [enlaces, cogidas] = await Promise.all([platform.rpc(accessToken, 'platform_issue_links'), platform.rpc(accessToken, 'platform_issue_claims')]);
    return json(res, 200, candidatasDe(issue, foto.leer().issues, enlaces, cogidas));
  } catch (error) {
    return failed(json, res, error);
  }
};
