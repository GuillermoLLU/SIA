import { failed, json, readBody } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { problemaDelTexto } from './ayudantes.js';
import { editarNota } from './ayudantes-editar.js';
import { NO_HAY_NOTA } from './constantes.js';

export const rutaEditarNota = (platform) => async (req, res, [id, , nota], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  if (!(Number(nota) > 0)) return json(res, 404, { error: NO_HAY_NOTA });
  try {
    const { body } = (await readBody(req)) ?? {};
    const problema = problemaDelTexto(body);
    if (problema) return json(res, 400, { error: problema });
    const prohibido = await editarNota(platform, quien, id, Number(nota), body);
    return prohibido ? json(res, 403, { error: prohibido }) : json(res, 200, { ok: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
