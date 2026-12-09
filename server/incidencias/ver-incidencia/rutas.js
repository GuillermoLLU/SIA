import { failed, json } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { NI_EN_REMEDY } from './constantes.js';

// Una incidencia por su número, para ver su detalle desde una búsqueda de relaciones: de la foto o, si no está (una
// resuelta hace tiempo o de otro grupo), de Remedy ahora
export const rutaVerIncidencia = ({ foto, lectura }) => async (req, res, [id]) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    await foto.alDia();
    const issue = foto.buscar(id) ?? (await lectura.incidencias([id])).get(id);
    return issue ? json(res, 200, { issue }) : json(res, 404, { error: NI_EN_REMEDY });
  } catch (error) {
    return failed(json, res, error);
  }
};
