import { failed, json, readBody } from '../../shared/http.js';

export const rutaDesbloquear = (candado) => async (req, res) => {
  if (req.method !== 'POST') return json(res, 404, { error: 'no encontrado' });
  try {
    if (!candado.echado()) return json(res, 200, { locked: false });
    const { key } = (await readBody(req)) ?? {};
    const intento = candado.probar(key);
    if (intento.wait) return json(res, 429, { error: `Demasiados intentos. Espera ${intento.wait} s.`, wait: intento.wait });
    if (!intento.ok) return json(res, 403, { error: 'PIN incorrecto.' });
    candado.echar(false);
    return json(res, 200, { locked: false });
  } catch (error) {
    return failed(json, res, error);
  }
};
