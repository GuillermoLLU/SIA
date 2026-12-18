import { failed, json, readBody } from '../../shared/http.js';
import { candidatasDe } from '../compartido/candidatas.js';
import { ID_DE_ISSUE, NO_ES_TUYA, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';
import { enOrden } from '../compartido/en-orden.js';
import { esMia } from '../compartido/es-mia.js';
import { familiaDe } from '../compartido/familia.js';
import { notaInterna, pasosParaPasar, quienTiene, titularDe } from '../compartido/llamadas.js';
import { origenesDe } from '../compartido/origen.js';
import { antecedentesDe, motivoDe, notaDeRecurrencia, recortada } from './ayudantes.js';
import { NO_VINCULABLE, YA_EN_FAMILIA } from './constantes.js';

export const rutaVincularAGrupo = ({ foto, platform }) => async (req, res, [id], { user, accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  const issue = foto.buscar(id);
  if (!issue) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
  try {
    const { parent } = (await readBody(req)) ?? {};
    const { issues } = foto.leer();
    const cogidas = await platform.rpc(accessToken, 'platform_issue_claims');
    if (!esMia(issue, user, cogidas)) return json(res, 403, { error: NO_ES_TUYA });
    if (familiaDe(id, issues)) return json(res, 400, { error: YA_EN_FAMILIA });
    const padre = candidatasDe(issue, issues, cogidas).parents.find((candidata) => candidata.id === parent);
    if (!padre) return json(res, 400, { error: NO_VINCULABLE });
    const notasDeLaPadre = await platform.rpc(accessToken, 'platform_issue_notes', { p_issue: padre.id });
    const titular = titularDe(cogidas, padre.id);
    const a = titular?.user_id ?? user.id;
    const origenes = origenesDe(foto, [id, padre.id]);
    await enOrden(platform, accessToken, [
      ...pasosParaPasar(padre.id, { a, yo: user.id, tiene: titular?.user_id ?? null, origen: origenes[padre.id] }),
      ...pasosParaPasar(id, { a, yo: user.id, tiene: quienTiene(cogidas, id), motivo: motivoDe(padre.id), origen: origenes[id] }),
      notaInterna(id, 'RECURRENCIA', notaDeRecurrencia(padre)),
      notaInterna(id, 'ANTECEDENTES', recortada(antecedentesDe(foto.buscar(padre.id), notasDeLaPadre))),
    ]);
    return json(res, 200, { holder: titular?.user_name ?? user.name, parent: padre.id, family: familiaDe(id, issues), remedy: [{ parent: padre.id, child: id }] });
  } catch (error) {
    return failed(json, res, error);
  }
};
