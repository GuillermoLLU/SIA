import { failed, json, readBody } from '../../shared/http.js';
import { candidatasDe } from '../compartido/candidatas.js';
import { ID_DE_ISSUE, NO_ES_TUYA, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';
import { enOrden } from '../compartido/en-orden.js';
import { esMia } from '../compartido/es-mia.js';
import { familiaDe } from '../compartido/familia.js';
import { notaInterna, pasosParaPasar, quienTiene } from '../compartido/llamadas.js';
import { origenesDe } from '../compartido/origen.js';
import { notaDeGrupo, porCriticidadYEdad, problemaDelGrupo } from './ayudantes.js';

export const rutaCrearGrupo = ({ foto, platform }) => async (req, res, [id], { user, accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  const issue = foto.buscar(id);
  if (!issue) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
  try {
    const cuerpo = (await readBody(req)) ?? {};
    const { issues } = foto.leer();
    const cogidas = await platform.rpc(accessToken, 'platform_issue_claims');
    if (!esMia(issue, user, cogidas)) return json(res, 403, { error: NO_ES_TUYA });
    const problema = problemaDelGrupo(cuerpo, candidatasDe(issue, issues, cogidas).loose);
    if (problema) return json(res, 400, { error: problema });
    const [padre, ...hijas] = [issue, ...cuerpo.children.map((hija) => foto.buscar(hija))].sort(porCriticidadYEdad).map((miembro) => miembro.id);
    const miembros = [padre, ...hijas];
    const origenes = origenesDe(foto, miembros);
    const nota = notaDeGrupo(cuerpo.problem, padre, hijas);
    await enOrden(platform, accessToken, [
      ...miembros.flatMap((miembro) => pasosParaPasar(miembro, { a: user.id, yo: user.id, tiene: quienTiene(cogidas, miembro), origen: origenes[miembro] })),
      ...miembros.map((miembro) => notaInterna(miembro, 'RECURRENCIA', nota)),
    ]);
    return json(res, 200, { holder: user.name, parent: padre, family: familiaDe(id, issues), remedy: hijas.map((hija) => ({ parent: padre, child: hija })) });
  } catch (error) {
    return failed(json, res, error);
  }
};
