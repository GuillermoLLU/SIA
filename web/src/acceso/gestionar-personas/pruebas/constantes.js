export const GESTORA = { id: '55555555-5555-4555-8555-555555555555', email: 'e2e@sia.test', name: 'Gestora 😀', views: ['people'] };
export const API_BASE = 'http://bridge.test/api';
export const HTML = '<div id="equipo"></div><div id="dialogo" data-marca="dialogo" hidden><h3 id="dialog-title" data-marca="titulo-del-dialogo"></h3><div id="dialog-body" data-marca="cuerpo-del-dialogo"></div><div id="dialog-actions"></div></div>';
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
export const NUEVA = { id: 'u-nueva', email: 'pepe@sia.test', name: 'PEPÉ 😀', role: 'r-agente' };
export const CON_LA_NUEVA = { 'GET /api/users': () => ({ status: 200, body: { users: [YO, { ...YO, id: NUEVA.id, email: NUEVA.email, name: NUEVA.name, role_id: 'r-agente', views: ['chat', 'issues'] }] } }) };
export const REGLAS_DE_SERIE_DETRAS = [{ id: 'r-u', label: 'Urgencias', builtin: false }, { id: 'r-b', label: 'Regla básica', builtin: true }];
const NOMBRE = 'El nombre necesita de 1 a 80 caracteres.';
const EMAIL = 'Email no válido.';
const CLAVE = 'La contraseña necesita de 6 a 72 caracteres; los acentos y los emojis ocupan más de uno.';
const EMAIL_DE_254 = `${'a'.repeat(245)}@sia.test`;
export const ENTRADAS_DEL_ALTA = [
  ['Ana', 'ana@sia.test', { name: 'ANA', email: 'ana@sia.test' }, null],
  ['', 'ana@sia.test', { name: '', email: 'ana@sia.test' }, NOMBRE],
  ['   ', 'ana@sia.test', { name: '', email: 'ana@sia.test' }, NOMBRE],
  ['x'.repeat(80), 'ana@sia.test', { name: 'X'.repeat(80), email: 'ana@sia.test' }, null],
  ['x'.repeat(81), 'ana@sia.test', { name: 'X'.repeat(81), email: 'ana@sia.test' }, NOMBRE],
  ['Ana', '', { name: 'ANA', email: '' }, EMAIL],
  ['Ana', 'ana.sia.test', { name: 'ANA', email: 'ana.sia.test' }, EMAIL],
  ['Ana', EMAIL_DE_254, { name: 'ANA', email: EMAIL_DE_254 }, null],
  ['Ana', `a${EMAIL_DE_254}`, { name: 'ANA', email: `a${EMAIL_DE_254}` }, EMAIL],
];
export const CLAVES_DEL_ALTA = [['', 'Escribe la contraseña.'], ['      ', 'Escribe la contraseña.'], ['abcde', CLAVE], ['abcdef', null], ['p'.repeat(72), null], ['p'.repeat(73), CLAVE]];
export const CLAVES_NUEVAS = [['', 'Escribe la contraseña nueva.'], ['      ', 'Escribe la contraseña nueva.'], ['abcde', CLAVE], ['abcdef', null], ['p'.repeat(72), null], ['p'.repeat(73), CLAVE]];
export const TOMADA_DE_REMEDY = '2026-12-15T09:00:00.000Z';
export const FOTO_DE_REMEDY = { taken: TOMADA_DE_REMEDY, issues: [{ id: 'INC1', assignee: 'JAVIER VARELA GONZALEZ' }, { id: 'INC2', assignee: 'JAVIER VARELA PRIETO' }] };
