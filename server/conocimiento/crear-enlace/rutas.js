import { failed, json, readBody } from '../../shared/http.js';
import { alcanza } from '../compartido/alcance.js';
import { NO_EDITA_ENLACES } from '../compartido/constantes.js';
import { camposDelEnlace, tituloRepetido } from './ayudantes-campos.js';
import { crear } from './ayudantes.js';
import { SIN_ACCESO_AL_CONOCIMIENTO, TITULO_REPETIDO } from './constantes.js';

export const rutaCrearEnlace = async (req, res, partes, { db, perms, projects }) => {
  if (!perms?.links) return json(res, 403, { error: NO_EDITA_ENLACES });
  try {
    const cuerpo = (await readBody(req)) ?? {};
    if (!alcanza(projects, cuerpo.project_id)) return json(res, 403, { error: SIN_ACCESO_AL_CONOCIMIENTO });
    const campos = camposDelEnlace(cuerpo);
    if (campos.error) return json(res, 400, { error: campos.error });
    if (await tituloRepetido(db, cuerpo.project_id, campos.valor.title)) return json(res, 409, { error: TITULO_REPETIDO });
    return json(res, 200, await crear(db, cuerpo.project_id, campos.valor));
  } catch (error) {
    return failed(json, res, error);
  }
};
