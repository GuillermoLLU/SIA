import { failed, json, readBody } from '../../shared/http.js';
import { candidatasDe } from '../compartido/candidatas.js';
import { ID_DE_ISSUE, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';
import { leerFamilia } from '../compartido/leer-familia.js';
import { origenesDe } from '../compartido/origen.js';
import { problemaAlAnadir } from './ayudantes.js';
import { antecedentesDe, notaDeRecurrencia, recortada } from './ayudantes-notas.js';

export const rutaAnadirAlGrupo = ({ foto, platform }) => async (req, res, [id], { accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  const issue = foto.buscar(id);
  if (!issue) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
  try {
    const cuerpo = (await readBody(req)) ?? {};
    const { issues } = foto.leer();
    const [enlaces, cogidas] = await Promise.all([platform.rpc(accessToken, 'platform_issue_links'), platform.rpc(accessToken, 'platform_issue_claims')]);
    const candidatas = candidatasDe(issue, issues, enlaces, cogidas);
    const problema = problemaAlAnadir(cuerpo, candidatas);
    if (problema) return json(res, 400, { error: problema });
    const padre = candidatas.group;
    const notasDeLaPadre = await platform.rpc(accessToken, 'platform_issue_notes', { p_issue: padre.id });
    const holder = await platform.rpc(accessToken, 'platform_add_to_group', { p_issue: id, p_parent: padre.id, p_members: cuerpo.children, p_recurrence: notaDeRecurrencia(padre), p_background: recortada(antecedentesDe(foto.buscar(padre.id), notasDeLaPadre)), p_origins: origenesDe(foto, [padre.id, ...cuerpo.children]) });
    return json(res, 200, { holder, parent: padre.id, added: cuerpo.children, family: await leerFamilia(platform, accessToken, id, issues) });
  } catch (error) {
    return failed(json, res, error);
  }
};
