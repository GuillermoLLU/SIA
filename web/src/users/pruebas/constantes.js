export const API_BASE = 'http://bridge.test/api';
export const YO = { id: 'u-yo', email: 'gestora@sia.test', name: 'Gestora', views: ['people'] };
export const PERSONAS = [{ ...YO, role_id: 'r-agente', rule_id: null, active: true, knowledge: [] }];
export const ROLES = [{ id: 'r-agente', name: 'Agente', views: ['issues'], rule_id: null, builtin: 'agent', people: 1 }];
export const REGLAS = [{ id: 'basic', label: 'Regla básica', builtin: true }];
export const BASE = { groups: [] };
export const HTML = '<div id="equipo"></div><div id="dialogo"><h3 id="dialog-title"></h3><div id="dialog-body"></div><div id="dialog-actions"></div></div>';
export const GESTORA = { id: '55555555-5555-4555-8555-555555555555', email: 'e2e@sia.test', name: 'Gestora 😀', views: ['people'] };
export const RUTAS = {
  'GET /api/users': () => ({ status: 200, body: { users: PERSONAS } }),
  'GET /api/users/roles': () => ({ status: 200, body: { roles: ROLES } }),
  'GET /api/users/rules': () => ({ status: 200, body: { rules: REGLAS } }),
};
export const ID_RARO = 'a/b c';
