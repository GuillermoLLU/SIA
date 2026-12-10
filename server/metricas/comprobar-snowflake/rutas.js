import { clientNetworkError } from '../../shared/client-network.js';
import { failed, json } from '../../shared/http.js';
import { FUERA_DE_LA_VPN } from './constantes.js';

export const rutaComprobarSnowflake = (enLaVpn) => async (req, res) => {
  if (await enLaVpn()) return json(res, 200, { ok: true });
  return failed(json, res, clientNetworkError('vpn', FUERA_DE_LA_VPN));
};
