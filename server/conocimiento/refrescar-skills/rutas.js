import { json } from '../../shared/http.js';

export const rutaRefrescarSkills = (sincronizar, catalogo) => async (req, res, partes, { base }) => {
  await sincronizar(base);
  return json(res, 200, { ok: true, skills: catalogo(base) });
};
