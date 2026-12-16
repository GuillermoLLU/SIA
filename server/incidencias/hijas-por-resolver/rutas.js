import { failed, json } from '../../shared/http.js';
import { issueMia } from '../compartido/ayudantes-mia.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { hijasPorResolver } from './ayudantes.js';

export const rutaHijasPorResolver = ({ foto, platform }) => async (req, res, [id], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    await issueMia({ foto, platform }, quien, id, 'resolver');
    const [enlaces, cogidas] = await Promise.all([platform.rpc(quien.accessToken, 'platform_issue_links'), platform.rpc(quien.accessToken, 'platform_issue_claims')]);
    return json(res, 200, hijasPorResolver(id, foto.leer().issues, enlaces, cogidas, quien.user));
  } catch (error) {
    return failed(json, res, error);
  }
};
