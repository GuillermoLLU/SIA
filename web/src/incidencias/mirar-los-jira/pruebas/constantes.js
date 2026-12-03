export const API_BASE = 'http://bridge.test/api';
export const CABECERAS = { Authorization: 'Bearer prueba' };
export const CON_CUERPO = { 'Content-Type': 'application/json', ...CABECERAS };
export const HTML = '<div data-marca="mesa"><section data-marca="seguimiento"></section><p data-marca="fuera">Fuera</p></div>';
export const MIRADO = { 'POST /api/issues/escalations/check': () => ({ status: 200, body: { checkedAt: '2026-12-03T10:00:00.000Z' } }) };
export const SIN_PERMISO = { 'POST /api/issues/escalations/check': () => ({ status: 403, body: { error: 'No tienes acceso a Issues.' } }) };
export const MESA_CAIDA = 'No se pudo leer la mesa.';
