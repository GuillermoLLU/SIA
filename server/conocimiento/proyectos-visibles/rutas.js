import { failed, json } from '../../shared/http.js';

export const rutaProyectosVisibles = (proyectosVisibles) => async (req, res, partes, { base }) => {
  try {
    return json(res, 200, await proyectosVisibles(base));
  } catch (error) {
    return failed(json, res, error);
  }
};
