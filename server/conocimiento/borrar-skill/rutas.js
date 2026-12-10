import fs from 'node:fs';
import path from 'node:path';
import { failed, json } from '../../shared/http.js';
import { ID_NO_VALIDO, SIN_LABORATORIO } from '../compartido/constantes.js';
import { idDeSkill } from '../compartido/id-de-skill.js';
import { borrar, esComun } from './ayudantes.js';
import { COMUN_SIN_PERMISO } from './constantes.js';

export const rutaBorrarSkill = (carpetaDe, sincronizar) => async (req, res, [, parte], { db, base, perms }) => {
  if (!perms?.lab) return json(res, 403, { error: SIN_LABORATORIO });
  const id = idDeSkill(parte);
  if (id === null) return json(res, 400, { error: ID_NO_VALIDO });
  try {
    if (!perms.owner && await esComun(db, id)) return json(res, 403, { error: COMUN_SIN_PERMISO });
    await borrar(db, id);
    fs.rmSync(path.join(carpetaDe(base), id), { recursive: true, force: true });
    await sincronizar(base);
    return json(res, 200, { ok: true, deleted: id });
  } catch (error) {
    return failed(json, res, error);
  }
};
