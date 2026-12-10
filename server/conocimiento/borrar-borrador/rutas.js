import fs from 'node:fs';
import path from 'node:path';
import { failed, json } from '../../shared/http.js';
import { ID_NO_VALIDO, SIN_LABORATORIO } from '../compartido/constantes.js';
import { idDeSkill } from '../compartido/id-de-skill.js';

export const rutaBorrarBorrador = (carpeta) => (req, res, [parte], { perms }) => {
  if (!perms?.lab) return json(res, 403, { error: SIN_LABORATORIO });
  const id = idDeSkill(parte);
  if (id === null) return json(res, 400, { error: ID_NO_VALIDO });
  try {
    fs.rmSync(path.join(carpeta, id), { recursive: true, force: true });
    return json(res, 200, { ok: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
