import { json, readBody } from '../../shared/http.js';
import { cambiosDe } from './ayudantes.js';

export const rutaGuardarConfiguracion = (almacen) => async (req, res) => {
  almacen.patch(cambiosDe(await readBody(req), almacen.read().snowflake));
  return json(res, 200, { ok: true });
};
