import { failed, json, readBody } from '../../shared/http.js';
import { enlacesDe } from '../compartido/ayudantes-familia.js';
import { ID_DE_ISSUE, NO_ES_TUYA, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';
import { enOrden } from '../compartido/en-orden.js';
import { esMia } from '../compartido/es-mia.js';
import { familiaDe } from '../compartido/familia.js';
import { notaInterna } from '../compartido/llamadas.js';
import { SIN_RELACION } from './constantes.js';
import { enlaceAQuitar, notasDeLaCorreccion } from './reglas.js';

// La relación vive en Remedy: aquí solo quedan las notas [ACT], y quitarla allí queda pendiente.
export const rutaQuitarRelacion = ({ foto, platform }) => async (req, res, [id], { user, accessToken }) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  const issue = foto.buscar(id);
  if (!issue) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
  try {
    const { child } = (await readBody(req)) ?? {};
    if (typeof child !== 'string' || !ID_DE_ISSUE.test(child)) return json(res, 400, { error: SIN_RELACION });
    const { issues } = foto.leer();
    const enlace = enlaceAQuitar(id, child, enlacesDe(issues));
    if (!enlace) return json(res, 404, { error: SIN_RELACION });
    if (!esMia(issue, user, await platform.rpc(accessToken, 'platform_issue_claims'))) return json(res, 403, { error: NO_ES_TUYA });
    await enOrden(platform, accessToken, notasDeLaCorreccion(enlace).map(([miembro, texto]) => notaInterna(miembro, 'ACT', texto)));
    return json(res, 200, { family: familiaDe(id, issues), remedy: { parent: enlace.padre, child: enlace.hija } });
  } catch (error) {
    return failed(json, res, error);
  }
};
