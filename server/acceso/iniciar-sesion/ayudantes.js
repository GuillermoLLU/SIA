import { clientNetworkError } from '../../shared/client-network.js';
import { FORMA_EMAIL, MAX_CONTRASENA, MAX_EMAIL } from './constantes.js';

const lleno = (valor) => typeof valor === 'string' && valor.trim() !== '';

export const queFalta = (email, password) => {
  if (!lleno(email) && !lleno(password)) return 'Escribe email y contraseña.';
  if (!lleno(email)) return 'Escribe el email.';
  return lleno(password) ? null : 'Escribe la contraseña.';
};

export const problemaCredenciales = ({ email, password, remember }) => {
  const falta = queFalta(email, password);
  if (falta) return falta;
  if (email.trim().length > MAX_EMAIL || !FORMA_EMAIL.test(email.trim())) return 'Escribe un email válido.';
  if (password.length > MAX_CONTRASENA) return `La contraseña admite como mucho ${MAX_CONTRASENA} caracteres.`;
  return remember === undefined || typeof remember === 'boolean' ? null : '«Mantener la sesión» tiene que ser sí o no.';
};

export const problemaCertificados = async (platform) => {
  try {
    await platform.health();
    return null;
  } catch (error) {
    if (error.code !== 'certs') throw error;
    return error;
  }
};

export const faltaRed = (certificados, vpn) => {
  if (certificados && !vpn) return clientNetworkError('certs-vpn', 'Faltan los certificados y la VPN del cliente.', certificados.help?.url);
  if (certificados) return certificados;
  return vpn ? null : clientNetworkError('vpn', 'No estás conectado a la VPN del cliente.');
};
