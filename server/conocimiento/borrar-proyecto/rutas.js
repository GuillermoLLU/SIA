import { failed, json } from '../../shared/http.js';
import { NO_ABRE_LA_ADMINISTRACION } from '../compartido/constantes.js';
import { borrarProyecto } from './ayudantes.js';
import { ID_DE_PROYECTO, NO_EXISTE } from './constantes.js';

export const rutaBorrarProyecto = (alBorrar) => async (req, res, [, id], { db, perms }) => {
  if (!perms?.admin) return json(res, 403, { error: NO_ABRE_LA_ADMINISTRACION });
  if (!ID_DE_PROYECTO.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    await borrarProyecto(db, id);
    await alBorrar();
    return json(res, 200, { ok: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
