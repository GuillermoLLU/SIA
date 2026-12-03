import { conEstado } from '../../shared/con-estado.js';

export const leerEnlace = async (db, id) => {
  const { data, error } = await db.from('project_links').select().eq('id', id).maybeSingle();
  if (error) throw conEstado(500, error.message);
  return data;
};

export const borrar = async (db, id) => {
  const { error } = await db.from('project_links').delete().eq('id', id);
  if (error) throw conEstado(500, error.message);
};
