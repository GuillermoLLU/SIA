import { huella } from '../compartido/huella.js';

export const conSuProyecto = (skills, grupos) => {
  const nombres = new Map(grupos.map((grupo) => [grupo.token, grupo.name]));
  return skills.map((skill) => ({ ...skill, scope: skill.scope && huella(skill.scope), scopeName: nombres.get(skill.scope) ?? null }));
};
