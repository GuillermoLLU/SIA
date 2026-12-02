import path from 'node:path';
import { rutaBorrarSkill } from '../rutas.js';
import { baseDeTablasFalsa, carpetaTemporal, ponerBorrador, servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { BASE_DE_QUIEN_LLAMA, BORRADOR, SKILLS } from '../../compartido/pruebas/constantes.js';

export const montar = async (t, perms, fallos = []) => {
  const raiz = carpetaTemporal(t);
  const carpeta = path.join(raiz, BASE_DE_QUIEN_LLAMA.id);
  for (const id of ['jira', 'faq']) ponerBorrador(carpeta, id, BORRADOR);
  const { db, tablas } = baseDeTablasFalsa(t, { skills: structuredClone(SKILLS) }, fallos);
  const sincronizadas = [];
  const ruta = rutaBorrarSkill((base) => path.join(raiz, base.id), async (base) => { sincronizadas.push(base); });
  const url = await servirConContexto(t, ruta, { db, base: BASE_DE_QUIEN_LLAMA, perms });
  return { url: `${url}/skills`, carpeta, tablas, sincronizadas };
};
