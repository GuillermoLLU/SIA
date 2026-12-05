import { conEstado } from '../../shared/con-estado.js';
import { gruposDeLaBase } from './ayudantes.js';
import { NO_SE_LEEN, YA_NO_EXISTE } from './constantes.js';

export const crearFijarProyectos = (platform) => async (jwt, id, proyectos) => {
  const leidos = await gruposDeLaBase(platform, jwt);
  if (!leidos?.grupos) throw conEstado(400, NO_SE_LEEN);
  if (!proyectos.every((proyecto) => leidos.grupos.has(proyecto))) throw conEstado(409, YA_NO_EXISTE);
  await platform.rpc(jwt, 'platform_set_knowledge', { p_user: id, p_base: leidos.baseId, p_groups: [...new Set(proyectos)].map((proyecto) => leidos.grupos.get(proyecto)) });
};
