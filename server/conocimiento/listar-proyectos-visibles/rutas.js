import { json } from '../../shared/http.js';

export const rutaListarProyectosVisibles = (proyectosVisibles) => async (req, res, partes, { base }) => json(res, 200, await proyectosVisibles(base));
