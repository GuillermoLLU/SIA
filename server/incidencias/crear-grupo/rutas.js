import { failed, json, readBody } from '../../shared/http.js';
import { candidatasDe } from '../compartido/candidatas.js';
import { ID_DE_ISSUE, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';
import { leerFamilia } from '../compartido/leer-familia.js';
import { origenesDe } from '../compartido/origen.js';
import { notaDeGrupo, porCriticidadYEdad, problemaDelGrupo } from './ayudantes.js';

export const rutaCrearGrupo = ({ foto, platform }) => async (req, res, [id], { accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  const issue = foto.buscar(id);
  if (!issue) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
  try {
    const cuerpo = (await readBody(req)) ?? {};
    const { issues } = foto.leer();
    const [enlaces, cogidas] = await Promise.all([platform.rpc(accessToken, 'platform_issue_links'), platform.rpc(accessToken, 'platform_issue_claims')]);
    const problema = problemaDelGrupo(cuerpo, candidatasDe(issue, issues, enlaces, cogidas).loose);
    if (problema) return json(res, 400, { error: problema });
    const [padre, ...hijas] = [issue, ...cuerpo.children.map((hija) => foto.buscar(hija))].sort(porCriticidadYEdad).map((miembro) => miembro.id);
    const holder = await platform.rpc(accessToken, 'platform_create_recurrence_group', { p_issue: id, p_parent: padre, p_members: [padre, ...hijas], p_note: notaDeGrupo(cuerpo.problem, padre, hijas), p_origins: origenesDe(foto, [padre, ...hijas]) });
    return json(res, 200, { holder, parent: padre, family: await leerFamilia(platform, accessToken, id, issues) });
  } catch (error) {
    return failed(json, res, error);
  }
};
