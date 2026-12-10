import { PERMISOS, TODOS_LOS_PERMISOS } from './constantes.js';

export const cleanPerms = (perms) => Object.fromEntries(PERMISOS.map((permiso) => [permiso, Boolean(perms?.[permiso])]));

export const permsFromRow = (fila) => {
  if (!fila || typeof fila !== 'object') return null;
  return { name: String(fila.name || ''), owner: Boolean(fila.owner), ...cleanPerms(fila.owner ? TODOS_LOS_PERMISOS : fila.perms) };
};
