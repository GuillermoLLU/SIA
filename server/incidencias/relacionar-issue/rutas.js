import { failed, json, readBody } from '../../shared/http.js';
import { familiaDe } from '../compartido/familia.js';
import { ID_DE_ISSUE, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';
import { enlaceNuevo } from './ayudantes-enlace.js';

export const rutaRelacionarIssue = ({ foto, platform }) => async (req, res, [id], { accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  if (!foto.buscar(id)) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
  try {
    const cuerpo = (await readBody(req)) ?? {};
    const { issues } = foto.leer();
    const enlace = enlaceNuevo(id, cuerpo.with, issues, await platform.rpc(accessToken, 'platform_issue_links'));
    if (enlace.error) return json(res, 400, { error: enlace.error });
    await platform.rpc(accessToken, 'platform_link_issues', { p_issue: id, p_parent: enlace.padre, p_child: enlace.hija });
    return json(res, 200, { family: familiaDe(id, issues, await platform.rpc(accessToken, 'platform_issue_links')) });
  } catch (error) {
    return failed(json, res, error);
  }
};
