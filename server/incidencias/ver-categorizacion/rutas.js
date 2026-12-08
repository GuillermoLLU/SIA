import { conEstado } from '../../shared/con-estado.js';
import { failed, json } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';
import { esMia } from '../compartido/es-mia.js';
import { categorizacionDe } from './ayudantes.js';
import { SIN_REMEDY } from './constantes.js';

export const rutaVerCategorizacion = ({ foto, platform, catalogos }) => async (req, res, [id], { user, accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const issue = foto.buscar(id);
    if (!issue) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
    const catalogo = await catalogos();
    if (!catalogo) throw conEstado(409, SIN_REMEDY);
    const cogidas = await platform.rpc(accessToken, 'platform_issue_claims');
    return json(res, 200, categorizacionDe(issue, catalogo, esMia(issue, user, cogidas)));
  } catch (error) {
    return failed(json, res, error);
  }
};
