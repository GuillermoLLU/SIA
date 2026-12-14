import { failed, json } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { issueResoluble } from '../compartido/resoluble.js';
import { sugerir, unaALaVez } from './ayudantes.js';

export const rutaSugerirCategoria = ({ foto, platform, preguntar }) => {
  const enCurso = new Map();
  return async (req, res, [id], quien) => {
    if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
    try {
      const issue = await issueResoluble({ foto, platform }, quien, id);
      const delEquipo = await platform.rpc(quien.accessToken, 'platform_issue_notes', { p_issue: id });
      return json(res, 200, await unaALaVez(enCurso, `${quien.user.id} ${id}`, () => sugerir(issue, delEquipo, preguntar)));
    } catch (error) {
      return failed(json, res, error);
    }
  };
};
