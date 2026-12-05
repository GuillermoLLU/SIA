import { failed, json, readBody } from '../../shared/http.js';

export const rutaBloquear = (candado, quienLlama) => async (req, res) => {
  if (req.method !== 'POST') return json(res, 404, { error: 'no encontrado' });
  try {
    if (!(await quienLlama(req))) return json(res, 401, { error: 'Inicia sesión.', auth: true });
    if (!candado.tienePin()) {
      const { key } = (await readBody(req)) ?? {};
      if (key === undefined) return json(res, 409, { error: 'Aún no hay PIN de bloqueo.', hasKey: false });
      if (!candado.ponerPin(key)) return json(res, 400, { error: 'El PIN son 4 dígitos.' });
    }
    candado.echar(true);
    return json(res, 200, { locked: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
