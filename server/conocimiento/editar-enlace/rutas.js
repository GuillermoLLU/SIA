import { failed, json, readBody } from '../../shared/http.js';
import { alcanza } from '../compartido/alcance.js';
import { NO_EDITA_ENLACES } from '../compartido/constantes.js';
import { camposDelEnlace, tituloRepetido } from './ayudantes-campos.js';
import { guardar, leerEnlace, mezcla } from './ayudantes.js';
import { ID_DE_ENLACE, NO_EXISTE, SIN_ACCESO_AL_CONOCIMIENTO, SIN_ACCESO_AL_ENLACE, TITULO_REPETIDO } from './constantes.js';

export const rutaEditarEnlace = async (req, res, [id], { db, perms, projects }) => {
  if (!perms?.links) return json(res, 403, { error: NO_EDITA_ENLACES });
  if (!ID_DE_ENLACE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const cuerpo = (await readBody(req)) ?? {};
    const actual = await leerEnlace(db, id);
    if (!actual || !alcanza(projects, actual.project_id)) return json(res, 403, { error: SIN_ACCESO_AL_ENLACE });
    const proyecto = cuerpo.project_id === undefined ? actual.project_id : cuerpo.project_id;
    if (!alcanza(projects, proyecto)) return json(res, 403, { error: SIN_ACCESO_AL_CONOCIMIENTO });
    const campos = camposDelEnlace(mezcla(actual, cuerpo));
    if (campos.error) return json(res, 400, { error: campos.error });
    if (await tituloRepetido(db, proyecto, campos.valor.title, actual.id)) return json(res, 409, { error: TITULO_REPETIDO });
    return json(res, 200, await guardar(db, id, { ...campos.valor, project_id: proyecto }));
  } catch (error) {
    return failed(json, res, error);
  }
};
