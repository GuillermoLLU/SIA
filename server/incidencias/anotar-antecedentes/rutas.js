import { failed, json, readBody } from '../../shared/http.js';
import { candidatasDe } from '../compartido/candidatas.js';
import { ID_DE_ISSUE, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';
import { notaDeAntecedentes, problemaDeLosAntecedentes } from './ayudantes.js';

export const rutaAnotarAntecedentes = ({ foto, platform }) => async (req, res, [id], { accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  const issue = foto.buscar(id);
  if (!issue) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
  try {
    const { parents } = (await readBody(req)) ?? {};
    const [enlaces, cogidas] = await Promise.all([platform.rpc(accessToken, 'platform_issue_links'), platform.rpc(accessToken, 'platform_issue_claims')]);
    const antecedentes = candidatasDe(issue, foto.leer().issues, enlaces, cogidas).history;
    const problema = problemaDeLosAntecedentes(parents, antecedentes);
    if (problema) return json(res, 400, { error: problema });
    const marcadas = parents.map((marcada) => antecedentes.find((antecedente) => antecedente.id === marcada));
    return json(res, 200, { id: await platform.rpc(accessToken, 'platform_add_issue_note', { p_issue: id, p_body: notaDeAntecedentes(marcadas), p_visibility: 'internal', p_tag: 'ANTECEDENTES' }) });
  } catch (error) {
    return failed(json, res, error);
  }
};
