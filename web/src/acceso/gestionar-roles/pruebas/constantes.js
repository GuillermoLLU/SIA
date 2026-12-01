export const API_BASE = 'http://bridge.test/api';
export const ADMIN = { id: 'r-admin', name: 'Administrador', views: ['chat', 'issues', 'backlog', 'metrics', 'links', 'lab', 'admin', 'people'], rule_id: null, builtin: 'admin', people: 1 };
export const AGENTE = { id: 'r-agente', name: 'Agente', views: ['issues'], rule_id: 'u1', builtin: 'agent', people: 3 };
export const PROPIO = { id: 'r-propio', name: '<b>Soporte</b>', views: [], rule_id: 'otra', builtin: null, people: 0 };
export const REGLAS = [{ id: 'basic', label: 'Regla básica', builtin: true }, { id: 'u1', label: 'Urgencias', builtin: false }];
export const NOMBRE_LARGO = 'Rol de soporte nocturno para incidencias críticas de tienda';
export const GESTOR = { id: 'u-gestor', email: 'e2e@sia.test', name: 'Elena', views: ['people'] };
