import { conEstado } from '../../shared/con-estado.js';
import { CAMPOS } from './constantes.js';

export const leerEnlace = async (db, id) => {
  const { data, error } = await db.from('project_links').select().eq('id', id).maybeSingle();
  if (error) throw conEstado(500, error.message);
  return data;
};

export const mezcla = (actual, cuerpo) => Object.fromEntries(CAMPOS.map((campo) => [campo, cuerpo[campo] === undefined ? actual[campo] : cuerpo[campo]]));

export const guardar = async (db, id, parche) => {
  const { data, error } = await db.from('project_links').update({ ...parche, updated_at: new Date().toISOString() }).eq('id', id).select().single();
  if (error) throw conEstado(500, error.message);
  return data;
};
