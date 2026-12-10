import { failed, json } from '../../shared/http.js';
import { ID_NO_VALIDO } from '../compartido/constantes.js';
import { huella } from '../compartido/huella.js';
import { idDeSkill } from '../compartido/id-de-skill.js';
import { leerFicheros, leerSkill } from './ayudantes.js';
import { NO_ENCONTRADA } from './constantes.js';

export const rutaVerSkill = async (req, res, [, parte], { db }) => {
  const id = idDeSkill(parte);
  if (id === null) return json(res, 400, { error: ID_NO_VALIDO });
  try {
    const skill = await leerSkill(db, id);
    if (!skill) return json(res, 404, { error: NO_ENCONTRADA });
    const ficheros = await leerFicheros(db, id);
    return json(res, 200, { ...skill, scope: skill.scope && huella(skill.scope), files: ficheros.map(({ path, content }) => ({ path, content })) });
  } catch (error) {
    return failed(json, res, error);
  }
};
