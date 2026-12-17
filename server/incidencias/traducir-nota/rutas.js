import { json } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_ESTA_EN_LA_FOTO, NO_EXISTE } from '../compartido/constantes.js';
import { crearTraducciones } from './traducciones.js';

export const rutaTraducirNota = ({ foto, traducir }) => {
  const traduccionDe = crearTraducciones(traducir);
  return async (req, res, [id]) => {
    if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
    const issue = foto.buscar(id);
    if (!issue) return json(res, 404, { error: NO_ESTA_EN_LA_FOTO });
    const nota = String(issue.notes ?? '');
    if (!nota.trim()) return json(res, 200, { text: '', translated: false });
    try {
      return json(res, 200, { text: await traduccionDe(id, nota), translated: true });
    } catch {
      return json(res, 200, { text: nota, translated: false });
    }
  };
};
