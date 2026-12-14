import { failed, json } from '../../shared/http.js';
import { intentarEnBorradores } from '../compartido/borradores.js';
import { categoriasPara } from '../compartido/categorias.js';
import { MOTIVOS_SIN_ANALIZAR } from '../compartido/constantes-categorias.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { issueResoluble } from '../compartido/resoluble.js';
import { borradorDeResolver } from './ayudantes.js';
import { comprobarResolver } from './ayudantes-comprobar.js';

export const rutaAbrirResolver = ({ foto, platform, borradores }) => async (req, res, [id], quien) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    const issue = await issueResoluble({ foto, platform }, quien, id);
    const delEquipo = await platform.rpc(quien.accessToken, 'platform_issue_notes', { p_issue: id });
    const categorias = categoriasPara(issue);
    const draft = intentarEnBorradores(borradores, (db) => borradorDeResolver(db, quien.user.id, id, categorias));
    return json(res, 200, { check: comprobarResolver(issue, delEquipo), draft, categories: categorias, reasons: MOTIVOS_SIN_ANALIZAR, product: issue.product });
  } catch (error) {
    return failed(json, res, error);
  }
};
