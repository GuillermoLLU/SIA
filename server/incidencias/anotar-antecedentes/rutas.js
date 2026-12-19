import { failed, json, readBody } from '../../shared/http.js';
import { candidatasDe } from '../compartido/candidatas.js';
import { ID_DE_ISSUE, NO_ES_TUYA, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';
import { enOrden } from '../compartido/en-orden.js';
import { esMia } from '../compartido/es-mia.js';
import { familiaDe } from '../compartido/familia.js';
import { notaInterna } from '../compartido/llamadas.js';
import { miembrosDe, notaDeAntecedentes, problemaDeLosAntecedentes } from './ayudantes.js';

export const rutaAnotarAntecedentes = ({ foto, platform }) => async (req, res, [id], { user, accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  const issue = foto.buscar(id);
  if (!issue) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
  try {
    const { parents } = (await readBody(req)) ?? {};
    const { issues } = foto.leer();
    const cogidas = await platform.rpc(accessToken, 'platform_issue_claims');
    if (!esMia(issue, user, cogidas)) return json(res, 403, { error: NO_ES_TUYA });
    const antecedentes = candidatasDe(issue, issues, cogidas).history;
    const problema = problemaDeLosAntecedentes(parents, antecedentes);
    if (problema) return json(res, 400, { error: problema });
    const nota = notaDeAntecedentes(parents.map((marcada) => antecedentes.find((antecedente) => antecedente.id === marcada)));
    const familia = familiaDe(id, issues);
    await enOrden(platform, accessToken, miembrosDe(id, familia).map((miembro) => notaInterna(miembro, 'ANTECEDENTES', nota)));
    return json(res, 200, { family: familia });
  } catch (error) {
    return failed(json, res, error);
  }
};
