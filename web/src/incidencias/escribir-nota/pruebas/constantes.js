export const API_BASE = 'http://bridge.test/api';
export const CABECERAS = { Authorization: 'Bearer prueba' };
export const CON_CUERPO = { 'Content-Type': 'application/json', ...CABECERAS };
export const ID = 'INC000027680016';
export const HTML = '<div data-marca="mesa"><div data-wpanel="notes"></div><p data-marca="fuera">Fuera</p><form data-marca="otro-formulario"><textarea data-marca="otra-caja"></textarea></form></div>';
export const RUTAS = { [`POST /api/issues/${ID}/notes`]: () => ({ status: 200, body: { id: 'n1' } }) };
export const RUTAS_DEL_BRIDGE = {
  'POST /api/issues/INC%201%2Fx/notes': () => ({ status: 200, body: { id: 'n1' } }),
  'POST /api/issues/INC2/notes': () => ({ status: 400, body: { error: 'La nota necesita texto, hasta 4.000 caracteres.' } }),
};
export const NOTA = '  La PDA 3 vuelve a coger red.  ';
