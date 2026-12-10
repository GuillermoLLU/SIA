import { MAX_CONTRASENA, MIN_CONTRASENA } from './constantes.js';

export const problemaContrasena = (contrasena) => {
  if (typeof contrasena !== 'string' || !contrasena.trim()) return 'Escribe la contraseña nueva.';
  if (contrasena.length < MIN_CONTRASENA) return `La contraseña necesita ${MIN_CONTRASENA} caracteres o más.`;
  return contrasena.length > MAX_CONTRASENA ? `La contraseña admite como mucho ${MAX_CONTRASENA} caracteres.` : null;
};
