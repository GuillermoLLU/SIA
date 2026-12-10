import { failed, json, readBody } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { origenParaLaBase } from '../compartido/origen.js';
import { problemaDelTraspaso } from './ayudantes.js';

export const rutaTraspasarIssue = ({ foto, platform }) => async (req, res, [id], { accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const cuerpo = (await readBody(req)) ?? {};
    const problema = problemaDelTraspaso(cuerpo);
    if (problema) return json(res, 400, { error: problema });
    await platform.rpc(accessToken, 'platform_transfer_issue', { p_issue: id, p_to: cuerpo.to, p_comment: cuerpo.comment.trim(), ...origenParaLaBase(foto, id) });
    return json(res, 200, { ok: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
