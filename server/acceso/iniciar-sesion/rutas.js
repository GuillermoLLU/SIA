import { failed, json, readBody } from '../../shared/http.js';
import { problemaCredenciales } from './ayudantes.js';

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

export const rutaEntrar = (autenticacion, alEntrar) => async (req, res) => {
  if (req.method !== 'POST') return json(res, 404, { error: 'no encontrado' });
  try {
    const credenciales = await readBody(req);
    const problema = problemaCredenciales(credenciales);
    if (problema) return json(res, 400, { error: problema });
    const entrada = await autenticacion.login(credenciales.email, credenciales.password, credenciales.remember === true);
    if (entrada.wait) return json(res, 429, { error: `Demasiados intentos. Espera ${entrada.wait} s.`, wait: entrada.wait });
    if (entrada.error) return json(res, 401, { error: entrada.error });
    await alEntrar(entrada.token);
    return json(res, 200, { token: entrada.token, user: entrada.user });
  } catch (error) {
    return failed(json, res, error);
  }
};

export const rutaComprobarEquipo = (comprobar) => async (req, res) => {
  if (req.method !== 'POST') return json(res, 404, { error: 'no encontrado' });
  try {
    await comprobar();
    return json(res, 200, { ok: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
