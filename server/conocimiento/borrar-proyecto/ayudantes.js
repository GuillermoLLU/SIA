import { conEstado } from '../../shared/con-estado.js';

const comprobado = ({ data, error }) => {
  if (error) throw conEstado(500, error.message);
  return data;
};

export const borrarProyecto = async (db, id) => {
  const tokens = comprobado(await db.from('access_grants').select().eq('project_id', id)).map((concesion) => concesion.token);
  comprobado(await db.from('access_groups').delete().in('token', tokens));
  comprobado(await db.from('projects').delete().eq('id', id));
};
