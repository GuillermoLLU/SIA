import { failed, json } from '../../shared/http.js';
import { resultado } from '../compartido/resultado.js';
import { conSuProyecto } from './ayudantes.js';

export const rutaListarSkills = async (req, res, partes, { db, base, perms }) => {
  try {
    const skills = await resultado(db.from('skills').select().order('id'));
    const grupos = await resultado(db.from('access_groups').select());
    const gestionadas = perms?.owner ? skills : skills.filter((skill) => base.tokens.includes(skill.scope));
    return json(res, 200, conSuProyecto(gestionadas, grupos));
  } catch (error) {
    return failed(json, res, error);
  }
};
