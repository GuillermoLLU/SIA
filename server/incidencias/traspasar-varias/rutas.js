import { failed, json, readBody } from '../../shared/http.js';
import { problemaDelTraspaso } from './ayudantes.js';
import { traspasarCada } from './ayudantes-base.js';

export const rutaTraspasarVarias = (deps) => async (req, res, partes, { accessToken }) => {
  try {
    const cuerpo = (await readBody(req)) ?? {};
    const problema = problemaDelTraspaso(cuerpo);
    if (problema) return json(res, 400, { error: problema });
    return json(res, 200, { results: await traspasarCada(deps, accessToken, cuerpo) });
  } catch (error) {
    return failed(json, res, error);
  }
};
