import { failed, json } from '../../shared/http.js';

export const rutaSesionGuardada = (autenticacion, alEntrar) => async (req, res) => {
  if (req.method !== 'GET') return json(res, 404, { error: 'no encontrado' });
  try {
    const token = req.headers['x-sia-auth'];
    const contexto = await autenticacion.context(token, { fresh: true });
    if (!contexto) return json(res, 401, { error: 'sin sesión' });
    await alEntrar(token);
    return json(res, 200, { user: contexto.user });
  } catch (error) {
    return failed(json, res, error);
  }
};
