import { conEstado } from '../../shared/con-estado.js';

export const crear = async (db, proyecto, campos) => {
  const { data, error } = await db.from('project_links').insert({ project_id: proyecto, ...campos }).select().single();
  if (error) throw conEstado(500, error.message);
  return data;
};
