export const API_BASE = 'http://bridge.test/api';
export const CABECERAS = { Authorization: 'Bearer prueba' };
export const CON_CUERPO = { 'Content-Type': 'application/json', ...CABECERAS };
export const ID = 'INC1';
export const LOGO = '<div class="lock-logo" data-marca="logo"></div>';
export const PADRE = { id: 'INC2', status: 'PENDING', priority: 'HIGH', center: '100', text: 'PDA <sin> red', children: 2, jira: 'SGAEWMSAP-7', holder: 'Luis' };
export const SUELTA = { id: 'INC3', status: 'RARO', priority: 'RARA', center: '', text: 'Otra', children: 0, jira: null, holder: null };
export const CERRADA = { id: 'INC6', status: 'CLOSED', priority: 'LOW', center: '100', text: 'Sorter parado', children: 1, jira: null, holder: null };
export const CANDIDATAS = { parents: [PADRE], loose: [SUELTA], history: [CERRADA], group: null };
export const EN_GRUPO = { ...CANDIDATAS, group: { ...PADRE, id: 'INC<9>' } };
export const FAMILIA = { parent: { id: 'INC2' }, children: [{ id: 'INC1', source: 'sia' }], backgrounds: [] };
export const CON_ANTECEDENTES = { ...FAMILIA, backgrounds: [{ id: 'INC6' }] };
export const HTML = '<div data-marca="mesa"><form data-marca="otro-formulario"><input data-marca="otra-caja"><button type="button" data-ir-a-paso="2" data-marca="ninguna-de-fuera">Ninguna</button></form></div>';
export const RUTAS = {
  'GET /api/issues/INC1/recurrence': () => ({ status: 200, body: CANDIDATAS }),
  'POST /api/issues/INC1/recurrence/join': () => ({ status: 200, body: { holder: 'Luis', parent: 'INC2', family: FAMILIA } }),
  'POST /api/issues/INC1/recurrence/group': () => ({ status: 200, body: { holder: 'Ana', parent: 'INC2', family: FAMILIA } }),
  'POST /api/issues/INC1/recurrence/none': () => ({ status: 200, body: { id: 9 } }),
  'POST /api/issues/INC1/recurrence/add': () => ({ status: 200, body: { holder: 'Luis', parent: 'INC<9>', added: ['INC3'], family: FAMILIA } }),
  'POST /api/issues/INC1/recurrence/background': () => ({ status: 200, body: { family: CON_ANTECEDENTES } }),
};
export const RUTAS_DEL_BRIDGE = {
  'GET /api/issues/INC%201%2Fx/recurrence': () => ({ status: 200, body: CANDIDATAS }),
  'POST /api/issues/INC%201%2Fx/recurrence/join': () => ({ status: 200, body: { holder: 'Luis' } }),
  'POST /api/issues/INC%201%2Fx/recurrence/group': () => ({ status: 200, body: { holder: 'Luis' } }),
  'POST /api/issues/INC%201%2Fx/recurrence/none': () => ({ status: 200, body: { id: 9 } }),
  'POST /api/issues/INC%201%2Fx/recurrence/add': () => ({ status: 200, body: { holder: 'Luis' } }),
  'POST /api/issues/INC%201%2Fx/recurrence/background': () => ({ status: 200, body: { id: 9 } }),
  'POST /api/issues/INC2/recurrence/join': () => ({ status: 403, body: { error: 'Esa issue no es tuya.' } }),
};
