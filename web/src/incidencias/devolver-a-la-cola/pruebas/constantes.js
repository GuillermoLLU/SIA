import { DIALOGO } from '../../../ui/pruebas/constantes-dialogo.js';

export const API_BASE = 'http://bridge.test/api';
export const CABECERAS = { Authorization: 'Bearer prueba' };
export const CON_CUERPO = { 'Content-Type': 'application/json', ...CABECERAS };
export const ISSUE = { id: 'INC1', text: 'PDA <sin> red' };
export const HTML = `<div data-marca="mesa"><button type="button" data-release data-marca="devolver">Devolver a la cola</button><p data-marca="fuera">Fuera</p></div>${DIALOGO}`;
export const RUTAS = { 'POST /api/issues/INC1/release': () => ({ status: 200, body: { ok: true } }) };
export const RUTAS_DEL_BRIDGE = {
  'POST /api/issues/INC%201%2Fx/release': () => ({ status: 200, body: { ok: true } }),
  'POST /api/issues/INC2/release': () => ({ status: 409, body: { error: 'Esa issue ya no es tuya.' } }),
};
