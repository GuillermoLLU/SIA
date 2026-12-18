export const API_BASE = 'http://bridge.test/api';
export const CABECERAS = { Authorization: 'Bearer prueba' };
export const CON_CUERPO = { 'Content-Type': 'application/json', ...CABECERAS };
export const HTML = '<div data-marca="mesa"><button type="button" data-quitar-relacion data-issue="INC4" data-child="INC7">Quitar</button><button type="button" data-marca="otro-boton">Otro</button></div>';
export const RUTAS = { 'DELETE /api/issues/INC4/links': () => ({ status: 200, body: { family: null, remedy: { parent: 'INC4', child: 'INC7' } } }) };
export const RUTAS_DEL_BRIDGE = {
  'DELETE /api/issues/INC%201%2Fx/links': () => ({ status: 200, body: { family: null } }),
  'DELETE /api/issues/INC2/links': () => ({ status: 403, body: { error: 'Esa issue no es tuya.' } }),
};
