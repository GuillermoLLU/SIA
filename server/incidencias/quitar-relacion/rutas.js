import { failed, json, readBody } from '../../shared/http.js';
import { leerFamilia } from '../compartido/leer-familia.js';
import { ID_DE_ISSUE, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';
import { SIN_RELACION } from './constantes.js';

export const rutaQuitarRelacion = ({ foto, platform }) => async (req, res, [id], { accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  if (!foto.buscar(id)) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
  try {
    const { child } = (await readBody(req)) ?? {};
    if (typeof child !== 'string' || !ID_DE_ISSUE.test(child)) return json(res, 400, { error: SIN_RELACION });
    await platform.rpc(accessToken, 'platform_unlink_issues', { p_issue: id, p_child: child });
    return json(res, 200, { family: await leerFamilia(platform, accessToken, id, foto.leer().issues) });
  } catch (error) {
    return failed(json, res, error);
  }
};
