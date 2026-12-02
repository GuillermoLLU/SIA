import { failed, json } from '../../shared/http.js';
import { ID_NO_VALIDO, SIN_LABORATORIO } from '../compartido/constantes.js';
import { idDeSkill } from '../compartido/id-de-skill.js';
import { leerBorrador } from './ayudantes.js';
import { NO_ENCONTRADO } from './constantes.js';

export const rutaVerBorrador = (carpeta) => (req, res, [parte], { perms }) => {
  if (!perms?.lab) return json(res, 403, { error: SIN_LABORATORIO });
  const id = idDeSkill(parte);
  if (id === null) return json(res, 400, { error: ID_NO_VALIDO });
  try {
    const ficheros = leerBorrador(carpeta, id);
    return ficheros ? json(res, 200, { id, files: ficheros }) : json(res, 404, { error: NO_ENCONTRADO });
  } catch (error) {
    return failed(json, res, error);
  }
};
