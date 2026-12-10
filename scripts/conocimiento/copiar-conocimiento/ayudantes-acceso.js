import { bajo } from './ayudantes-filas.js';
import { insertar, leer } from './ayudantes-tablas.js';

export const copiarAcceso = async ({ origen, destino, proyectos }) => {
  const grupos = await leer(origen, 'access_groups', 'token, name, created_at', ['token']);
  await insertar(destino, 'access_groups', grupos);
  const permisos = bajo(await leer(origen, 'access_grants', 'token, project_id', ['token', 'project_id']), 'project_id', proyectos);
  await insertar(destino, 'access_grants', permisos);
  return `grupos: ${grupos.length}, permisos: ${permisos.length}`;
};
