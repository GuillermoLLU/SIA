import path from 'node:path';
import { failed, json, readBody } from '../../shared/http.js';
import { ID_NO_VALIDO, SIN_LABORATORIO } from '../compartido/constantes.js';
import { idDeSkill } from '../compartido/id-de-skill.js';
import { escribirBorrador } from './ayudantes.js';
import { problemaDeLosFicheros } from './ayudantes-ficheros.js';

export const rutaGuardarBorrador = (carpeta) => async (req, res, [parte], { perms }) => {
  if (!perms?.lab) return json(res, 403, { error: SIN_LABORATORIO });
  const id = idDeSkill(parte);
  if (id === null) return json(res, 400, { error: ID_NO_VALIDO });
  try {
    const { files } = await readBody(req);
    const problema = problemaDeLosFicheros(files);
    if (problema) return json(res, 400, { error: problema });
    escribirBorrador(path.join(carpeta, id), files);
    return json(res, 200, { ok: true });
  } catch (error) {
    return failed(json, res, error);
  }
};
