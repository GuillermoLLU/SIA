import { rutaEditarEnlace } from '../rutas.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { baseDeTablasFalsa, servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { ABRE_TODO, ENLACES, VISIBLES } from '../../compartido/pruebas/constantes.js';
import { AHORA } from './constantes.js';

export const editar = async (t, cuerpo, { id = 1, perms = ABRE_TODO, fallos = [], enlaces = ENLACES } = {}) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date(AHORA) });
  const { db, tablas } = baseDeTablasFalsa(t, { project_links: structuredClone(enlaces) }, fallos);
  const url = await servirConContexto(t, rutaEditarEnlace, { db, perms, projects: VISIBLES });
  return { respuesta: await pedir(`${url}/${id}`, 'PUT', cuerpo), tablas };
};
