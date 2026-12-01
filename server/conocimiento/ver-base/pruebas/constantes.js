import { createHash } from 'node:crypto';

export const BASE = { id: 'b1', name: 'Base SIA', groups: [{ id: 'g1', name: 'Proyecto 1' }], groupsError: null };
export const GESTORA = { id: 'u-gestora', email: 'e2e@sia.test', name: 'Gestora', views: ['people'] };
export const BASE_E2E = { id: '88888888-8888-4888-8888-888888888888', name: 'Base SIA', url: 'https://aaaaaaaaaaaaaaaaaaaa.supabase.co', grupos: [{ token: 'token-uno', name: 'Proyecto 1' }] };
export const PROYECTO_1 = createHash('sha256').update('token-uno').digest('hex');
