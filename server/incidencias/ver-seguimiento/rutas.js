import { failed, json } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { seguimiento } from './ayudantes-seguimiento.js';

export const rutaVerSeguimiento = (platform) => async (req, res, [id], { accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const [movimientos, notas] = await Promise.all([platform.rpc(accessToken, 'platform_issue_events', { p_issue: id }), platform.rpc(accessToken, 'platform_issue_notes', { p_issue: id })]);
    return json(res, 200, { timeline: seguimiento(movimientos, notas) });
  } catch (error) {
    return failed(json, res, error);
  }
};
