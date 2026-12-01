import { createHash } from 'node:crypto';

export const ID = '11111111-1111-4111-8111-111111111111';
const P1 = 'a'.repeat(64);
export const VALIDOS = [[], [P1], Array.from({ length: 1000 }, () => P1)];
const SIN_PROYECTOS = 'Los proyectos tienen que ser una lista de proyectos de la base.';
export const NO_VALIDOS = [
  [{}, SIN_PROYECTOS],
  [{ projects: null }, SIN_PROYECTOS],
  [{ projects: P1 }, SIN_PROYECTOS],
  [{ projects: [5] }, SIN_PROYECTOS],
  [{ projects: [[P1]] }, SIN_PROYECTOS],
  [{ projects: [`${P1}a`] }, SIN_PROYECTOS],
  [{ projects: [`g${P1}`] }, SIN_PROYECTOS],
  [{ projects: ['A'.repeat(64)] }, SIN_PROYECTOS],
  [{ projects: Array.from({ length: 1001 }, () => P1) }, SIN_PROYECTOS],
  [null, SIN_PROYECTOS],
];
export const GESTORA = { id: 'u-gestora', email: 'e2e@sia.test', name: 'Gestora', views: ['people'] };
export const BASE_E2E = { id: '88888888-8888-4888-8888-888888888888', name: 'Base SIA', url: 'https://aaaaaaaaaaaaaaaaaaaa.supabase.co', grupos: [{ token: 'token-uno', name: 'Proyecto 1' }] };
export const PROYECTO_1 = createHash('sha256').update('token-uno').digest('hex');
export const PROYECTO_DESCONOCIDO = createHash('sha256').update('token-otro').digest('hex');
