import { failed, json } from '../../shared/http.js';
import { comprobar } from './ayudantes.js';

export const rutaComprobarEquipo = (equipo) => async (req, res) => {
  if (req.method !== 'POST') return json(res, 404, { error: 'no encontrado' });
  try {
    await comprobar(equipo);
    return json(res, 200, { ok: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
