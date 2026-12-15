import { failed, json } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { SIN_RECURRENCIA } from './constantes.js';

export const rutaAnotarSinRecurrencia = (platform) => async (req, res, [id], { accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    return json(res, 200, { id: await platform.rpc(accessToken, 'platform_add_issue_note', { p_issue: id, p_body: SIN_RECURRENCIA, p_visibility: 'internal', p_tag: 'RECURRENCIA' }) });
  } catch (error) {
    return failed(json, res, error);
  }
};
