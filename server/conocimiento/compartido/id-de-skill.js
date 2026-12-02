import { ID_DE_SKILL } from './constantes.js';

export const idDeSkill = (parte) => {
  try {
    const id = decodeURIComponent(parte);
    return ID_DE_SKILL.test(id) ? id : null;
  } catch {
    return null;
  }
};
