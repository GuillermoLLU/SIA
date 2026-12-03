export const API_BASE = 'http://bridge.test/api';
export const HTML = '<div data-marca="mesa"><input name="otro" /><form data-act-form="otra"></form></div>';
export const CABECERAS = { Authorization: 'Bearer prueba' };
export const CON_CUERPO = { 'Content-Type': 'application/json', ...CABECERAS };
export const YO = { id: 'u-yo', name: 'Lola', groups: ['SGA'] };
export const ESCALADO = { id: 'INC9', sisu: false, owner: 'Pepe' };
export const ESCALADO_SISU = { id: 'INC8', sisu: true, owner: 'Bea' };
export const COMPANEROS = [
  { id: 'u1', name: 'Ana', groups: ['SGA'] },
  { id: 'u2', name: 'Pepe', groups: [' sga '] },
  { id: 'u3', name: 'Bea', groups: ['SISU'] },
  { id: 'u4', name: 'Dani' },
];
export const RUTAS_DEL_BRIDGE = {
  'GET /api/issues/teammates': () => ({ status: 200, body: { teammates: COMPANEROS } }),
  'POST /api/issues/INC%209%2Fx/take': () => ({ status: 200, body: { ok: true } }),
  'POST /api/issues/INC%209%2Fx/notes': () => ({ status: 200, body: { id: 'n1' } }),
  'POST /api/issues/INC2/take': () => ({ status: 409, body: { error: 'Ya la tiene otra persona.' } }),
};
