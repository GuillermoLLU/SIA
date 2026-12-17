import { failed, json, readBody } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';
import { familiaDe } from '../compartido/familia.js';
import { leerFamilia } from '../compartido/leer-familia.js';
import { miembrosDe } from './ayudantes.js';
import { SIN_ANTECEDENTE } from './constantes.js';

export const rutaQuitarAntecedente = ({ foto, platform }) => async (req, res, [id], { accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  if (!foto.buscar(id)) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
  try {
    const { background } = (await readBody(req)) ?? {};
    if (typeof background !== 'string' || !ID_DE_ISSUE.test(background)) return json(res, 400, { error: SIN_ANTECEDENTE });
    const { issues } = foto.leer();
    const [enlaces, guardados] = await Promise.all([platform.rpc(accessToken, 'platform_issue_links'), platform.rpc(accessToken, 'platform_issue_backgrounds')]);
    const miembros = miembrosDe(id, familiaDe(id, issues, enlaces, guardados));
    await platform.rpc(accessToken, 'platform_remove_background', { p_issue: id, p_owner: miembros[0], p_members: miembros, p_background: background });
    return json(res, 200, { family: await leerFamilia(platform, accessToken, id, issues) });
  } catch (error) {
    return failed(json, res, error);
  }
};
