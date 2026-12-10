import { clientNetworkError } from '../../shared/client-network.js';

const problemaCertificados = async (platform) => {
  try {
    await platform.health();
    return null;
  } catch (error) {
    if (error.code !== 'certs') throw error;
    return error;
  }
};

const faltaRed = (certificados, vpn) => {
  if (certificados && !vpn) return clientNetworkError('certs-vpn', 'Faltan los certificados y la VPN del cliente.', certificados.help?.url);
  if (certificados) return certificados;
  return vpn ? null : clientNetworkError('vpn', 'No estás conectado a la VPN del cliente.');
};

export const comprobar = async ({ platform, refreshCerts, onVpn, vpnHost }) => {
  let certificados = await problemaCertificados(platform);
  if (certificados) {
    await refreshCerts();
    certificados = await problemaCertificados(platform);
  }
  const falta = faltaRed(certificados, !vpnHost || await onVpn(vpnHost));
  if (falta) throw falta;
};
