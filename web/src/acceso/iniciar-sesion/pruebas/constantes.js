import { randomUUID } from 'node:crypto';

export const API_BASE = 'http://bridge.test/api';
export const LOGO = '<div class="lock-logo" role="img" aria-label="SIA"></div>';
export const CORP = '<div class="lock-corp" role="img" aria-label="Inditex"></div>';
export const ELENA = { id: 'u1', email: 'elena@sia.test', name: 'Elena' };
export const TOKEN = randomUUID();
export const CLAVE = randomUUID();
export const SESION_VALIDA = { 'GET /api/auth/me': () => ({ status: 200, body: { user: ELENA } }) };
export const EQUIPO_LISTO = { 'POST /api/auth/check': () => ({ status: 200, body: { ok: true } }) };
export const SIN_VPN = { status: 503, body: { error: 'No estás conectado a la VPN del cliente.', code: 'vpn' } };
export const ENTRA = { 'POST /api/auth/login': () => ({ status: 200, body: { token: TOKEN, user: ELENA } }) };
export const VACIOS = [
  ['', '', 'Escribe email y contraseña.'],
  ['  ', ' ', 'Escribe email y contraseña.'],
  ['', CLAVE, 'Escribe el email.'],
  ['   ', CLAVE, 'Escribe el email.'],
  [ELENA.email, '', 'Escribe la contraseña.'],
  [ELENA.email, '   ', 'Escribe la contraseña.'],
];
