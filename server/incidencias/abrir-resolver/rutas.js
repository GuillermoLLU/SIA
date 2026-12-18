import { failed, json } from '../../shared/http.js';
import { intentarEnBorradores } from '../compartido/borradores.js';
import { CATEGORIAS_DE_CIERRE } from '../compartido/constantes-categorias.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { conNotasDeSia } from '../compartido/con-notas-de-sia.js';
import { issueResoluble } from '../compartido/resoluble.js';
import { borradorDeResolver } from './ayudantes.js';
import { comprobarResolver } from './ayudantes-comprobar.js';

export const rutaAbrirResolver = ({ foto, platform, borradores }) => async (req, res, [id], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const issue = await conNotasDeSia(platform, quien.accessToken, await issueResoluble({ foto, platform }, quien, id));
    return json(res, 200, { check: comprobarResolver(issue), draft: intentarEnBorradores(borradores, (db) => borradorDeResolver(db, quien.user.id, id)), categories: CATEGORIAS_DE_CIERRE });
  } catch (error) {
    return failed(json, res, error);
  }
};
