import { failed, json, readBody } from '../../shared/http.js';
import { candidatasDe } from '../compartido/candidatas.js';
import { ID_DE_ISSUE, NO_ES_TUYA, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';
import { enOrden } from '../compartido/en-orden.js';
import { esMia } from '../compartido/es-mia.js';
import { familiaDe } from '../compartido/familia.js';
import { notaInterna, pasosParaPasar, quienTiene, titularDe } from '../compartido/llamadas.js';
import { origenesDe } from '../compartido/origen.js';
import { problemaAlAnadir } from './ayudantes.js';
import { antecedentesDe, motivoDe, notaDeRecurrencia, recortada } from './ayudantes-notas.js';

export const rutaAnadirAlGrupo = ({ foto, platform }) => async (req, res, [id], { user, accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  const issue = foto.buscar(id);
  if (!issue) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
  try {
    const cuerpo = (await readBody(req)) ?? {};
    const { issues } = foto.leer();
    const cogidas = await platform.rpc(accessToken, 'platform_issue_claims');
    if (!esMia(issue, user, cogidas)) return json(res, 403, { error: NO_ES_TUYA });
    const candidatas = candidatasDe(issue, issues, cogidas);
    const problema = problemaAlAnadir(cuerpo, candidatas);
    if (problema) return json(res, 400, { error: problema });
    const padre = candidatas.group;
    const notasDeLaPadre = await platform.rpc(accessToken, 'platform_issue_notes', { p_issue: padre.id });
    const titular = titularDe(cogidas, padre.id);
    const a = titular?.user_id ?? user.id;
    const origenes = origenesDe(foto, [padre.id, ...cuerpo.children]);
    const antecedentes = recortada(antecedentesDe(foto.buscar(padre.id), notasDeLaPadre));
    await enOrden(platform, accessToken, [
      ...pasosParaPasar(padre.id, { a, yo: user.id, tiene: titular?.user_id ?? null, origen: origenes[padre.id] }),
      ...cuerpo.children.flatMap((hija) => pasosParaPasar(hija, { a, yo: user.id, tiene: quienTiene(cogidas, hija), motivo: motivoDe(padre.id), origen: origenes[hija] })),
      ...cuerpo.children.flatMap((hija) => [notaInterna(hija, 'RECURRENCIA', notaDeRecurrencia(padre)), notaInterna(hija, 'ANTECEDENTES', antecedentes)]),
    ]);
    return json(res, 200, { holder: titular?.user_name ?? user.name, parent: padre.id, added: cuerpo.children, family: familiaDe(id, issues), remedy: cuerpo.children.map((hija) => ({ parent: padre.id, child: hija })) });
  } catch (error) {
    return failed(json, res, error);
  }
};
