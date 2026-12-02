// Conocimiento en la base de la instancia, siempre con el JWT de quien actúa
// (la base decide: asignar es de quien gestiona Personas). Llegan inyectados
// el cliente de la plataforma y readGroups({ url, key, powerKey }), que lee
// los grupos (access_groups) de la base de conocimiento con la clave del dueño.
//
// Los proyectos (un grupo de acceso por proyecto, con su token) se guardan en
// memoria al leer la base; la web solo recibe { id, name } y, al asignar, ids.

import { PlatformError } from '../platform/client.js';
import { toGroups, publicGroups, pickGroups } from './groups.js';

export const createKnowledge = ({ platform, readGroups }) => {
  let known = { baseId: null, groups: null }; // los proyectos leídos, con sus tokens

  // La base de la instancia y sus proyectos: { id, name, groups: [{ id, name }]
  // | null, groupsError }, o null si la instancia aún no tiene base.
  const base = async (jwt) => {
    const [[b], access] = await Promise.all([platform.rpc(jwt, 'platform_list_bases'), platform.rpc(jwt, 'platform_base_access')]);
    if (!b) return null;
    const a = access.find((x) => x.id === b.id);
    let groups = null, groupsError = null;
    if (a) {
      try { groups = toGroups(await readGroups({ url: a.url, key: a.publishable_key, powerKey: a.power_key })); known = { baseId: b.id, groups }; }
      catch { groupsError = 'No se pudieron leer sus proyectos: revisa la clave del dueño en la instancia.'; }
    }
    return { id: b.id, name: b.name, groups: groups && publicGroups(groups), groupsError };
  };

  return {
    // lo asignado a quien llama (filas de platform_my_knowledge)
    mine: (jwt) => platform.rpc(jwt, 'platform_my_knowledge'),
    base,

    // Qué proyectos ve alguien (ids de la web; vacío: ninguno).
    async setProjects(jwt, userId, ids) {
      if (!known.groups) await base(jwt);
      if (!known.groups) throw new PlatformError(400, 'No se pueden leer los proyectos de la base: revisa la clave del dueño en la instancia.');
      const picked = pickGroups(known.groups, ids);
      if (picked.error) throw new PlatformError(409, picked.error);
      await platform.rpc(jwt, 'platform_set_knowledge', { p_user: userId, p_base: known.baseId, p_groups: picked.groups });
    },
  };
};
