import { failed, json, readBody } from '../../shared/http.js';
import { problemaDeLasNotas } from './ayudantes.js';
import { anotarCada } from './ayudantes-base.js';

export const rutaAnotarVarias = (platform) => async (req, res, partes, { accessToken }) => {
  try {
    const cuerpo = (await readBody(req)) ?? {};
    const problema = problemaDeLasNotas(cuerpo);
    if (problema) return json(res, 400, { error: problema });
    return json(res, 200, { results: await anotarCada(platform, accessToken, cuerpo) });
  } catch (error) {
    return failed(json, res, error);
  }
};
