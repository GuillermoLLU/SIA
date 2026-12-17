import { failed, json, readBody } from '../../shared/http.js';
import { enlacesDe } from '../compartido/ayudantes-familia.js';
import { leerFamilia } from '../compartido/leer-familia.js';
import { ID_DE_ISSUE, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';
import { SIN_RELACION } from './constantes.js';
import { enlaceAQuitar, quitarEnLaBase } from './reglas.js';

export const rutaQuitarRelacion = ({ foto, platform }) => async (req, res, [id], { accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  if (!foto.buscar(id)) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
  try {
    const { child } = (await readBody(req)) ?? {};
    if (typeof child !== 'string' || !ID_DE_ISSUE.test(child)) return json(res, 400, { error: SIN_RELACION });
    const { issues } = foto.leer();
    const enlace = enlaceAQuitar(id, child, enlacesDe(issues, await platform.rpc(accessToken, 'platform_issue_links')));
    if (!enlace) return json(res, 404, { error: SIN_RELACION });
    await platform.rpc(accessToken, ...quitarEnLaBase(id, enlace));
    return json(res, 200, { family: await leerFamilia(platform, accessToken, id, issues), remedy: enlace.origen === 'remedy' });
  } catch (error) {
    return failed(json, res, error);
  }
};
