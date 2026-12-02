import { failed, json, readBody } from '../../shared/http.js';
import { NO_ABRE_LA_ADMINISTRACION } from '../compartido/constantes.js';
import { crearProyecto, nombreValido } from './ayudantes.js';
import { SIN_NOMBRE } from './constantes.js';

export const rutaCrearProyecto = async (req, res, partes, { db, perms }) => {
  if (!perms?.admin) return json(res, 403, { error: NO_ABRE_LA_ADMINISTRACION });
  try {
    const { name: nombre } = (await readBody(req)) ?? {};
    if (!nombreValido(nombre)) return json(res, 400, { error: SIN_NOMBRE });
    return json(res, 200, await crearProyecto(db, nombre.trim()));
  } catch (error) {
    return failed(json, res, error);
  }
};
