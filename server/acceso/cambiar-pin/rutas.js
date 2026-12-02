import { failed, json, readBody } from '../../shared/http.js';

export const rutaCambiarPin = (candado, quienLlama) => async (req, res) => {
  if (req.method !== 'PUT') return json(res, 404, { error: 'no encontrado' });
  try {
    if (!(await quienLlama(req))) return json(res, 401, { error: 'Inicia sesión.', auth: true });
    if (candado.echado()) return json(res, 423, { error: 'pantalla bloqueada', locked: true });
    const { key, current } = (await readBody(req)) ?? {};
    const intento = candado.tienePin() ? candado.probar(current) : { ok: true };
    if (intento.wait) return json(res, 429, { error: `Demasiados intentos. Espera ${intento.wait} s.`, wait: intento.wait });
    if (!intento.ok) return json(res, 403, { error: 'El PIN actual no es correcto.' });
    if (!candado.ponerPin(key)) return json(res, 400, { error: 'El PIN son 4 dígitos.' });
    return json(res, 200, { ok: true, hasKey: true, len: key.length });
  } catch (error) {
    return failed(json, res, error);
  }
};
