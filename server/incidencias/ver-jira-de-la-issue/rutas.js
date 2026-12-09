import { failed, json } from '../../shared/http.js';
import { ID_DE_ISSUE, NO_EXISTE } from '../compartido/constantes.js';
import { verJiraDeLaIssue } from './ayudantes.js';

// piezas: { foto, jira, jiraBase }
export const rutaVerJiraDeLaIssue = (piezas) => async (req, res, [id]) => {
  if (!ID_DE_ISSUE.test(id)) return json(res, 404, { error: NO_EXISTE });
  try {
    return json(res, 200, await verJiraDeLaIssue(piezas, id));
  } catch (error) {
    return failed(json, res, error);
  }
};
