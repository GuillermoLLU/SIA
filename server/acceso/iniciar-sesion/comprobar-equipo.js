import { faltaRed, problemaCertificados } from './ayudantes.js';

export const crearComprobacionEquipo = ({ platform, refreshCerts, onVpn, vpnHost }) => async () => {
  let certificados = await problemaCertificados(platform);
  if (certificados) {
    await refreshCerts();
    certificados = await problemaCertificados(platform);
  }
  const falta = faltaRed(certificados, !vpnHost || await onVpn(vpnHost));
  if (falta) throw falta;
};
