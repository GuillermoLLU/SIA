import { failed, json } from '../../shared/http.js';

export const rutaListarEquipoDeIssues = (platform) => async (req, res, partes, { accessToken }) => {
  try {
    return json(res, 200, { people: await platform.rpc(accessToken, 'platform_issue_teammates') });
  } catch (error) {
    return failed(json, res, error);
  }
};
