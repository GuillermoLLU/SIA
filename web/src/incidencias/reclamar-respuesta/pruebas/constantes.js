export const API_BASE = 'http://bridge.test/api';
export const HTML = '<div data-marca="mesa"><input data-marca="campo-ajeno" /><form data-act-form="otra"></form></div>';
export const CABECERAS = { Authorization: 'Bearer prueba' };
export const CON_CUERPO = { 'Content-Type': 'application/json', ...CABECERAS };
export const RUTAS_DEL_BRIDGE = {
  'POST /api/issues/INC%201%2Fx/notes': () => ({ status: 200, body: { id: 'n1' } }),
  'POST /api/issues/INC2/notes': () => ({ status: 403, body: { error: 'No puedes.' } }),
};
export const DEL_PROVEEDOR = { id: 'INC1', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD' };
export const AVISO_AL_PROVEEDOR = 'Reclamación a Proveedor anotada en Seguimiento. Aún no le llega: irá por SIGLO cuando lo conectemos.';
