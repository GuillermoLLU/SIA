import { rutaPublicarSkill } from '../rutas.js';
import { baseDeTablasFalsa, servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { BASE_CON_SKILLS, BASE_DE_QUIEN_LLAMA } from '../../compartido/pruebas/constantes.js';

export const montar = async (t, perms, fallos = []) => {
  const { db, tablas } = baseDeTablasFalsa(t, structuredClone(BASE_CON_SKILLS.tablas), fallos);
  const sincronizadas = [];
  const url = await servirConContexto(t, rutaPublicarSkill(async (base) => { sincronizadas.push(base); }), { db, base: BASE_DE_QUIEN_LLAMA, perms });
  return { url: `${url}/skills/publish`, tablas, sincronizadas };
};

export const ficherosDe = (tablas, id) => tablas.skill_files.filter((fichero) => fichero.skill_id === id).map(({ path, content }) => ({ path, content }));

export const laSkill = (tablas, id) => tablas.skills.find((skill) => skill.id === id);
