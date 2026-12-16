import { failed, json } from '../../shared/http.js';
import { nombreValido, vinculoDe } from './ayudantes.js';
import { leerFoto } from './ayudantes-foto.js';
import { SIN_NOMBRE } from './constantes.js';

export const rutaComprobarAsignado = (ficheroDeLaFoto) => async (req, res) => {
  try {
    const nombre = new URL(req.url, 'http://localhost').searchParams.get('name');
    if (!nombreValido(nombre)) return json(res, 400, { error: SIN_NOMBRE });
    const foto = await leerFoto(ficheroDeLaFoto);
    return json(res, 200, foto ? { taken: foto.taken, ...vinculoDe(foto.issues, nombre) } : { taken: null, matches: 0, name: null });
  } catch (error) {
    return failed(json, res, error);
  }
};
