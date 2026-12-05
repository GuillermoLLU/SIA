import { failed, json } from '../../shared/http.js';

export const rutaCerrarSesion = (autenticacion, alSalir) => async (req, res) => {
  if (req.method !== 'POST') return json(res, 404, { error: 'no encontrado' });
  try {
    await autenticacion.logout(req.headers['x-sia-auth']);
    await alSalir();
    return json(res, 200, { ok: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
