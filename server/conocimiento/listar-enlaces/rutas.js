import { json } from '../../shared/http.js';

export const rutaListarEnlaces = async (req, res, partes, { db, projects }) => {
  if (!projects.length) return json(res, 200, []);
  const { data, error } = await db.from('project_links').select().in('project_id', projects.map((proyecto) => proyecto.id)).order('title');
  if (error) return json(res, 500, { error: error.message });
  return json(res, 200, data);
};
