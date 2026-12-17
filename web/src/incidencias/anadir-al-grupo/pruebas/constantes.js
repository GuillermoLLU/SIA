export const API_BASE = 'http://bridge.test/api';
export const CABECERAS = { Authorization: 'Bearer prueba' };
export const CON_CUERPO = { 'Content-Type': 'application/json', ...CABECERAS };
export const ID = 'INC1';
export const LOGO = '<div class="lock-logo" data-marca="logo"></div>';
export const PADRE = { id: 'INC<9>', status: 'IN_PROGRESS', priority: 'HIGH', center: '100', text: 'PDA <sin> red', children: 2, jira: 'SGAEWMSAP-7', holder: 'Luis' };
export const SUELTA = { id: 'INC3', status: 'RARO', priority: 'RARA', center: '', text: 'Otra', notes: 'Le PDA ne va pas.', children: 0, jira: null, holder: null };
export const OTRA = { id: 'INC4', status: 'ASSIGNED', priority: 'LOW', center: '100', text: 'Etiquetas', children: 1, jira: 'SGAEWMSAP-7', holder: 'Ana' };
export const CERRADA = { id: 'INC6', status: 'CLOSED', priority: 'LOW', center: '100', text: 'Sorter parado', children: 1, jira: null, holder: null };
export const CANDIDATAS = { parents: [PADRE], loose: [SUELTA, OTRA], history: [CERRADA], group: PADRE };
export const FAMILIA = { parent: { id: 'INC<9>' }, children: [{ id: 'INC1', source: 'sia' }, { id: 'INC3', source: 'sia' }], backgrounds: [] };
export const CON_ANTECEDENTES = { ...FAMILIA, backgrounds: [{ id: 'INC6' }] };
export const HTML = '<div data-marca="mesa"><div data-marca="hueco"></div><form data-marca="otro-formulario"><input data-marca="otra-caja"><button type="button" data-anadir data-marca="anadir-de-fuera">Añadir</button></form></div>';
export const RUTAS = {
  'GET /api/issues/INC1/recurrence': () => ({ status: 200, body: CANDIDATAS }),
  'POST /api/issues/INC1/recurrence/add': () => ({ status: 200, body: { holder: 'Luis', parent: 'INC<9>', added: ['INC3'], family: FAMILIA } }),
  'POST /api/issues/INC1/recurrence/background': () => ({ status: 200, body: { family: CON_ANTECEDENTES } }),
};
export const RUTAS_DEL_BRIDGE = {
  'GET /api/issues/INC%201%2Fx/translation': () => ({ status: 200, body: { text: 'Hola', translated: true } }),
  'GET /api/issues/INC%201%2Fx/recurrence': () => ({ status: 200, body: CANDIDATAS }),
  'POST /api/issues/INC%201%2Fx/recurrence/add': () => ({ status: 200, body: { holder: 'Luis' } }),
  'POST /api/issues/INC%201%2Fx/recurrence/background': () => ({ status: 200, body: { family: FAMILIA } }),
  'POST /api/issues/INC2/recurrence/add': () => ({ status: 403, body: { error: 'Esa issue no es tuya.' } }),
};
