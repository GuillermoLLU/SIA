import { failed, json, readBody } from '../../shared/http.js';
import { candidatasDe } from '../compartido/candidatas.js';
import { ID_DE_ISSUE, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';
import { familiaDe } from '../compartido/familia.js';
import { leerFamilia } from '../compartido/leer-familia.js';
import { miembrosDe, notaDeAntecedentes, problemaDeLosAntecedentes } from './ayudantes.js';

export const rutaAnotarAntecedentes = ({ foto, platform }) => async (req, res, [id], { accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  const issue = foto.buscar(id);
  if (!issue) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
  try {
    const { parents } = (await readBody(req)) ?? {};
    const { issues } = foto.leer();
    const [enlaces, cogidas, guardados] = await Promise.all([platform.rpc(accessToken, 'platform_issue_links'), platform.rpc(accessToken, 'platform_issue_claims'), platform.rpc(accessToken, 'platform_issue_backgrounds')]);
    const antecedentes = candidatasDe(issue, issues, enlaces, cogidas).history;
    const problema = problemaDeLosAntecedentes(parents, antecedentes);
    if (problema) return json(res, 400, { error: problema });
    const marcadas = parents.map((marcada) => antecedentes.find((antecedente) => antecedente.id === marcada));
    const miembros = miembrosDe(id, familiaDe(id, issues, enlaces, guardados));
    await platform.rpc(accessToken, 'platform_record_background', { p_issue: id, p_owner: miembros[0], p_members: miembros, p_body: notaDeAntecedentes(marcadas), p_backgrounds: parents });
    return json(res, 200, { family: await leerFamilia(platform, accessToken, id, issues) });
  } catch (error) {
    return failed(json, res, error);
  }
};
