import { FORMA_EMAIL, MAX_CONTRASENA, MAX_EMAIL } from './constantes.js';

const lleno = (valor) => typeof valor === 'string' && valor.trim() !== '';

const queFalta = (email, password) => {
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
