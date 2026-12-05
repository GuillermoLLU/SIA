import { failed, json } from '../../shared/http.js';
import { alcanza } from '../compartido/alcance.js';
import { NO_EDITA_ENLACES } from '../compartido/constantes.js';
import { borrar, leerEnlace } from './ayudantes.js';
import { ID_DE_ENLACE, NO_EXISTE, SIN_ACCESO_AL_ENLACE } from './constantes.js';

export const rutaBorrarEnlace = async (req, res, [id], { db, perms, projects }) => {
  if (!perms?.links) return json(res, 403, { error: NO_EDITA_ENLACES });
  if (!ID_DE_ENLACE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const enlace = await leerEnlace(db, id);
    if (!enlace) return json(res, 404, { error: NO_EXISTE });
    if (!alcanza(projects, enlace.project_id)) return json(res, 403, { error: SIN_ACCESO_AL_ENLACE });
    await borrar(db, id);
    return json(res, 200, { ok: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
