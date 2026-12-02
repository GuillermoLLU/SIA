import { failed, json, readBody } from '../../shared/http.js';
import { ID_DE_SKILL, ID_NO_VALIDO, SIN_LABORATORIO } from '../compartido/constantes.js';
import { esComun, publicar } from './ayudantes.js';
import { problemaDeLosFicheros } from './ayudantes-ficheros.js';
import { tokenDe } from './ayudantes-visibilidad.js';
import { COMUN_SIN_PERMISO, SIN_SKILL_MD, SKILL_MD, SKILL_MD_VACIO, VISIBILIDAD_NO_VALIDA } from './constantes.js';

export const rutaPublicarSkill = (sincronizar) => async (req, res, partes, { db, base, perms }) => {
  if (!perms?.lab) return json(res, 403, { error: SIN_LABORATORIO });
  try {
    const { id, files, scope: visibilidad } = (await readBody(req)) ?? {};
    if (typeof id !== 'string' || !ID_DE_SKILL.test(id)) return json(res, 400, { error: ID_NO_VALIDO });
    const problema = problemaDeLosFicheros(files);
    if (problema) return json(res, 400, { error: problema });
    const principal = files.find((fichero) => fichero.path === SKILL_MD);
    if (!principal) return json(res, 400, { error: SIN_SKILL_MD });
    if (!principal.content.trim()) return json(res, 400, { error: SKILL_MD_VACIO });
    const scope = tokenDe(base.tokens, visibilidad);
    if (scope === undefined) return json(res, 400, { error: VISIBILIDAD_NO_VALIDA });
    if (!perms.owner && (scope === null || await esComun(db, id))) return json(res, 403, { error: COMUN_SIN_PERMISO });
    await publicar(db, { id, files, scope });
    await sincronizar(base);
    return json(res, 200, { ok: true, id, files: files.length });
  } catch (error) {
    return failed(json, res, error);
  }
};
