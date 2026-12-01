import { randomUUID } from 'node:crypto';

export const SAL = '00112233445566778899aabbccddeeff';
export const NO_PINES = ['', '123', '12345', '12a4', ' 1234', '١٢٣٤', 1234, null, undefined];
export const ADMIN = { id: 'u-admin', email: 'admin@empresa.com', name: 'Admin', role: 'admin' };
export const CLAVE = 'Clave-Buena-2026!';
export const DOCE_HORAS = 12 * 60 * 60 * 1000;
export const TREINTA_DIAS = 30 * 24 * 60 * 60 * 1000;
export const QUIEN = { user: { id: 'u-admin', views: ['people'] }, accessToken: randomUUID() };
export const GESTOR = { id: 'u-gestor', email: 'e2e@sia.test', name: 'Gestora', views: ['people'] };
export const AGENTE = { id: '44444444-4444-4444-4444-444444444444', name: 'Agente', views: ['issues'], rule: null, builtin: 'agent' };
