export const API_BASE = 'http://bridge.test/api';
export const CABECERAS = { Authorization: 'Bearer prueba' };
export const CON_CUERPO = { 'Content-Type': 'application/json', ...CABECERAS };
export const HTML = '<div data-marca="mesa"><section data-marca="hoy"></section><p data-marca="fuera">Fuera</p></div>';
export const RUTAS = { 'POST /api/issues/next': () => ({ status: 200, body: { id: 'INC7' } }) };
export const RUTAS_DEL_BRIDGE = { 'POST /api/issues/next': () => ({ status: 200, body: { id: 'INC7' } }) };
export const CON_CINCO = { 'POST /api/issues/next': () => ({ status: 409, body: { error: 'Ya tienes cinco en curso: termina una antes de coger otra.' } }) };
