import { failed, json, readBody } from '../../shared/http.js';
import { avisoDeClaves } from '../compartido/aviso-de-claves.js';
import { asignar, peticionDeAlta, problemaAlta } from './ayudantes.js';
import { SIN_ASIGNAR } from './constantes.js';

export const rutaDarDeAlta = (platform, asignarProyectos, sincronizarClaves) => async (req, res, partes, who) => {
  try {
    const alta = (await readBody(req)) ?? {};
    const problema = problemaAlta(alta);
    if (problema) return json(res, 400, { error: problema });
    const { user } = await platform.users(who.accessToken, peticionDeAlta(alta));
    const fallo = await asignar(asignarProyectos, who.accessToken, user.id, alta.projects ?? []);
    const claves = avisoDeClaves(await sincronizarClaves(who.accessToken, user.id));
    return json(res, 200, { user, ...(fallo === null ? claves : { warning: `${SIN_ASIGNAR}${fallo}` }) });
  } catch (error) {
    return failed(json, res, error);
  }
};
