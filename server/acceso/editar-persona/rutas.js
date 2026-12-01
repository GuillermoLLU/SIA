import { failed, json, readBody } from '../../shared/http.js';
import { isUuid } from '../../shared/ids.js';
import { avisoDeClaves } from '../compartido/aviso-de-claves.js';
import { cambiarClave, cambiarDatos, problemaCambio, tocaElAcceso } from './ayudantes.js';
import { NO_EXISTE } from './constantes.js';

export const rutaEditarPersona = (platform, sincronizarClaves, refrescarPerfil) => async (req, res, [id], who) => {
  if (!isUuid(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const cambio = (await readBody(req)) ?? {};
    const problema = problemaCambio(cambio);
    if (problema) return json(res, 400, { error: problema });
    await cambiarDatos(platform, who.accessToken, id, cambio);
    await cambiarClave(platform, who.accessToken, id, cambio.password);
    if (id === who.user.id) refrescarPerfil(who.token);
    return json(res, 200, { ok: true, ...(tocaElAcceso(cambio) ? avisoDeClaves(await sincronizarClaves(who.accessToken, id)) : {}) });
  } catch (error) {
    return failed(json, res, error);
  }
};
