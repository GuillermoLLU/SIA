import { randomUUID } from 'node:crypto';

export const API_BASE = 'http://bridge.test/api';
export const LOGO = '<div class="lock-logo" role="img" aria-label="SIA"></div>';
export const CORP = '<div class="lock-corp" role="img" aria-label="Inditex"></div>';
export const CAMBIAR = { id: 'u1', email: 'elena@sia.test', name: 'Elena', must_change_password: true };
export const NUEVA = randomUUID();
export const GUARDA = { 'POST /api/auth/password': () => ({ status: 200, body: { ok: true } }) };
export const INCOMPLETAS = [
  ['', '', 'Escribe la contraseña nueva.'],
  ['   ', '   ', 'Escribe la contraseña nueva.'],
  ['', NUEVA, 'Escribe la contraseña nueva.'],
  [NUEVA, '', 'Repite la contraseña.'],
  [NUEVA, '  ', 'Repite la contraseña.'],
  [NUEVA, `${NUEVA}x`, 'Las dos contraseñas no coinciden.'],
  [NUEVA, ` ${NUEVA}`, 'Las dos contraseñas no coinciden.'],
];
