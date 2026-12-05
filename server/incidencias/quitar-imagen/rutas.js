import { failed, json } from '../../shared/http.js';
import { escribirEnBorradores } from '../compartido/borradores.js';
import { ID_DE_ISSUE, NO_ENCONTRADO, NO_EXISTE } from '../compartido/constantes.js';
import { issueResoluble } from '../compartido/resoluble.js';
import { quitarImagen } from './ayudantes.js';

export const rutaQuitarImagen = ({ foto, platform, borradores }) => async (req, res, [id, , , numero], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  if (!(Number(numero) > 0)) return json(res, 404, { error: NO_ENCONTRADO });
  try {
    await issueResoluble({ foto, platform }, quien, id);
    return json(res, 200, { at: escribirEnBorradores(borradores, (db) => quitarImagen(db, quien.user.id, id, Number(numero))) });
  } catch (error) {
    return failed(json, res, error);
  }
};
