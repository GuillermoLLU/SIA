import { failed, json } from '../../shared/http.js';
import { buscarIssues } from './ayudantes.js';

export const rutaBuscarIssue = ({ foto, platform }) => async (req, res, partes, { accessToken }, consulta) => {
  try {
    const cogidas = await platform.rpc(accessToken, 'platform_issue_claims');
    return json(res, 200, { results: buscarIssues(foto.leer().issues, cogidas, consulta.get('q') ?? '') });
  } catch (error) {
    return failed(json, res, error);
  }
};
