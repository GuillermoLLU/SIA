import { failed, json, readBody } from '../../shared/http.js';
import { escribirEnBorradores } from '../compartido/borradores.js';
import { comprobarCategoria } from '../compartido/categorias.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { issueResoluble } from '../compartido/resoluble.js';
import { guardarTexto } from './ayudantes.js';
import { camposDeResolver } from './ayudantes-campos.js';

export const rutaGuardarBorradorDeResolver = ({ foto, platform, borradores }) => async (req, res, [id], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const campos = camposDeResolver(await readBody(req));
    const issue = await issueResoluble({ foto, platform }, quien, id);
    comprobarCategoria(issue, campos.category);
    comprobarCategoria(issue, campos.suggested);
    return json(res, 200, { at: escribirEnBorradores(borradores, (db) => guardarTexto(db, quien.user.id, id, campos)) });
  } catch (error) {
    return failed(json, res, error);
  }
};
