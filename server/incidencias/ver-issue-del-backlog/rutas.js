import { failed, json } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';
import { paraSusOrigenes } from '../compartido/origen.js';
import { quienLaTiene } from './ayudantes.js';

export const rutaVerIssueDelBacklog = ({ foto, platform }) => async (req, res, [id], { user, accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  const issue = paraSusOrigenes(foto.leer().issues, user.groups).find((suya) => suya.id === id);
  if (!issue) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
  try {
    return json(res, 200, { issue, claimedBy: quienLaTiene(await platform.rpc(accessToken, 'platform_issue_claims'), id) });
  } catch (error) {
    return failed(json, res, error);
  }
};
