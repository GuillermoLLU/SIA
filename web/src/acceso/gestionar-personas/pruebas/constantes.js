export const GESTORA = { id: '55555555-5555-4555-8555-555555555555', email: 'e2e@sia.test', name: 'Gestora 😀', views: ['people'] };
export const API_BASE = 'http://bridge.test/api';
export const HTML = '<div id="equipo"></div><div id="dialogo" hidden><h3 id="dialog-title"></h3><div id="dialog-body"></div><div id="dialog-actions"></div></div>';
const TODAS = ['chat', 'issues', 'backlog', 'metrics', 'links', 'lab', 'admin', 'people'];
export const YO = { id: 'u-yo', email: 'gestora@sia.test', name: 'Gestora', role_id: 'r-admin', views: TODAS, rule_id: null, active: true, last_sign_in_at: null, knowledge: [] };
export const LUIS = { id: 'u-luis', email: 'luis@sia.test', name: 'Luis <b>B</b>', role_id: null, views: ['chat', 'metrics'], rule_id: 'regla-u', active: false, last_sign_in_at: null, knowledge: [{ base_id: 'b1', groups: [{ id: 'g1', name: 'Proyecto 1' }] }] };
export const ANA = { id: 'u-ana', email: 'ana@sia.test', name: 'Ana López', role_id: 'r-agente', views: ['chat', 'issues'], rule_id: 'regla-u', active: true, last_sign_in_at: null, knowledge: [{ base_id: 'b1', groups: [{ id: 'g1', name: 'Proyecto 1' }, { id: 'g2', name: 'Proyecto 2' }, { id: 'g-borrado', name: 'Borrado' }] }] };
export const ROLES = [
  { id: 'r-admin', name: 'Administrador', views: TODAS, rule_id: null, builtin: 'admin' },
  { id: 'r-agente', name: 'Agente', views: ['chat', 'issues'], rule_id: 'regla-u', builtin: 'agent' },
];
export const REGLAS = [{ id: 'regla-b', label: 'Regla básica', builtin: true }, { id: 'regla-u', label: 'Urgencias', builtin: false }];
const BASE = { name: 'Base SIA', groups: [{ id: 'g1', name: 'Proyecto 1' }, { id: 'g2', name: 'Proyecto <2>' }] };
export const CARGA = {
  'GET /api/users': () => ({ status: 200, body: { users: [YO, LUIS, ANA] } }),
  'GET /api/knowledge/base': () => ({ status: 200, body: { base: BASE } }),
  'GET /api/users/roles': () => ({ status: 200, body: { roles: ROLES } }),
  'GET /api/users/rules': () => ({ status: 200, body: { rules: REGLAS } }),
};
export const NUEVA = { id: 'u-nueva', email: 'pepe@sia.test', name: 'Pepé 😀', role: 'r-agente' };
export const REGLAS_DE_SERIE_DETRAS = [{ id: 'r-u', label: 'Urgencias', builtin: false }, { id: 'r-b', label: 'Regla básica', builtin: true }];
