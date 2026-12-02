import { json } from '../../shared/http.js';
import { SIN_LABORATORIO } from '../compartido/constantes.js';
import { huella } from '../compartido/huella.js';

export const rutaListarVisibilidades = async (req, res, partes, { db, base, perms }) => {
  if (!perms?.lab) return json(res, 403, { error: SIN_LABORATORIO });
  const { data: grupos, error } = await db.from('access_groups').select().order('name');
  if (error) return json(res, 500, { error: error.message });
  return json(res, 200, grupos.filter((grupo) => base.tokens.includes(grupo.token)).map((grupo) => ({ id: huella(grupo.token), name: grupo.name })));
};
