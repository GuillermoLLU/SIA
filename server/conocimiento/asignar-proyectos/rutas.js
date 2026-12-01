import { avisoDeClaves } from '../../shared/aviso-de-claves.js';
import { failed, json, readBody } from '../../shared/http.js';
import { isUuid } from '../../shared/ids.js';
import { proyectosValidos } from './ayudantes.js';
import { NO_EXISTE, SIN_PROYECTOS } from './constantes.js';

export const rutaAsignarProyectos = (asignarProyectos, sincronizarClaves, alCambiar) => async (req, res, [, id], who) => {
  if (!isUuid(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const { projects: proyectos } = (await readBody(req)) ?? {};
    if (!proyectosValidos(proyectos)) return json(res, 400, { error: SIN_PROYECTOS });
    await asignarProyectos(who.accessToken, id, proyectos);
    const problemas = await sincronizarClaves(who.accessToken, id);
    await alCambiar(who);
    return json(res, 200, { ok: true, ...avisoDeClaves(problemas) });
  } catch (error) {
    return failed(json, res, error);
  }
};
