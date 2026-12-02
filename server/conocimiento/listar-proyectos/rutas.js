import { failed, json } from '../../shared/http.js';
import { NO_ABRE_LA_ADMINISTRACION } from '../compartido/constantes.js';
import { listarProyectos } from './ayudantes.js';

export const rutaListarProyectos = (fetchAll) => async (req, res, partes, { db, perms }) => {
  if (!perms?.admin) return json(res, 403, { error: NO_ABRE_LA_ADMINISTRACION });
  try {
    return json(res, 200, await listarProyectos(db, fetchAll));
  } catch (error) {
    return failed(json, res, error);
  }
};
