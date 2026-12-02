import { failed, json, readBody } from '../../shared/http.js';
import { problemaContrasena } from './politica.js';

export const rutaElegirContrasena = (autenticacion, platform) => async (req, res) => {
  if (req.method !== 'POST') return json(res, 404, { error: 'no encontrado' });
  try {
    const token = req.headers['x-sia-auth'];
    const contexto = await autenticacion.context(token);
    if (!contexto) return json(res, 401, { error: 'Inicia sesión.' });
    const { password } = (await readBody(req)) ?? {};
    const problema = problemaContrasena(password);
    if (problema) return json(res, 400, { error: problema });
    await platform.updateOwnPassword(contexto.accessToken, password);
    await platform.rpc(contexto.accessToken, 'platform_password_changed');
    autenticacion.refreshProfile(token);
    return json(res, 200, { ok: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
