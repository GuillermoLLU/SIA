import { failed, json } from '../../shared/http.js';

export const rutaListarCompaneros = (platform) => async (req, res, partes, { user, accessToken }) => {
  try {
    const equipo = await platform.rpc(accessToken, 'platform_issue_teammates');
    return json(res, 200, { teammates: equipo.filter((companero) => companero.id !== user.id) });
  } catch (error) {
    return failed(json, res, error);
  }
};
