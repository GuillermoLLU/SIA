import { failed, json } from '../../shared/http.js';
import { filtrosDeBusqueda, recurrenciaDe } from '../compartido/ayudantes-relaciones.js';
import { ID_DE_ISSUE, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';

export const rutaBuscarRecurrencia = ({ foto }) => async (req, res, [id], quien, consulta) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    await foto.alDia();
    const issue = foto.buscar(id);
    if (!issue) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
    return json(res, 200, recurrenciaDe(issue, foto.leer().issues, filtrosDeBusqueda(issue, consulta)));
  } catch (error) {
    return failed(json, res, error);
  }
};
