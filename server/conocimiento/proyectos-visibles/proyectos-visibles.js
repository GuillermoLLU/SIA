import { proyectosDe } from './ayudantes.js';

export const crearProyectosVisibles = ({ abrirBase, necesitaEsquema }) => async (base) => {
  if (!base?.key || !base.tokens.length || await necesitaEsquema(base)) return [];
  const { data, error } = await abrirBase(base).from('access_grants').select('project_id, projects(id, name)').in('token', base.tokens);
  return error ? [] : proyectosDe(data);
};
