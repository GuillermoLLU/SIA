import { claveDe, sqlDeSkills } from './ayudantes.js';
import { AVISO_FINAL, MARCADOR } from './constantes.js';

export const sqlDeMontaje = (argumentos, esquema, skills) => {
  const clave = claveDe(argumentos);
  return esquema.replaceAll(MARCADOR, clave).replace(AVISO_FINAL, (aviso) => `${sqlDeSkills(skills)}\n${aviso}`);
};
