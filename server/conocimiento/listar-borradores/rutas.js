import { failed, json } from '../../shared/http.js';
import { SIN_LABORATORIO } from '../compartido/constantes.js';
import { borradores } from './ayudantes.js';

export const rutaListarBorradores = (carpeta) => (req, res, partes, { perms }) => {
  if (!perms?.lab) return json(res, 403, { error: SIN_LABORATORIO });
  try {
    return json(res, 200, borradores(carpeta));
  } catch (error) {
    return failed(json, res, error);
  }
};
