import { randomBytes } from 'node:crypto';
import { BYTES_TOKEN, RECORDAR_MS, SESION_MS } from './constantes.js';
import { esSesionViva, huella } from './ayudantes.js';

export const nuevaSesion = ({ userId, refreshToken, remember }) => {
  const token = randomBytes(BYTES_TOKEN).toString('base64url');
  return { token, session: { hash: huella(token), userId, refreshToken, remember, expires: Date.now() + (remember ? RECORDAR_MS : SESION_MS) } };
};

export const sesionesVivas = (sesiones) => (Array.isArray(sesiones) ? sesiones.filter(esSesionViva) : []);

export const sesionDe = (sesiones, token) => {
  if (typeof token !== 'string' || !token) return null;
  const buscada = huella(token);
  return sesionesVivas(sesiones).find((sesion) => sesion.hash === buscada) ?? null;
};
