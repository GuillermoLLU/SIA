export const API_BASE = 'http://bridge.test/api';
export const HTML = '<div data-marca="mesa"><input name="otro" /><form data-act-form="otra"></form><button type="button" data-transfer-mode="team">Fuera</button></div>';
export const CABECERAS = { Authorization: 'Bearer prueba' };
export const CON_CUERPO = { 'Content-Type': 'application/json', ...CABECERAS };
export const ISSUE = { id: 'INC1', sisu: false, text: 'PDA sin red' };
export const ISSUE_SISU = { id: 'INC2', sisu: true, text: 'Cinta parada' };
export const COMPANEROS = [
  { id: 'u1', name: 'Ana <SGA>', groups: ['SGA'] },
  { id: 'u2', name: 'Bea', groups: [' sisu '] },
  { id: 'u3', name: 'Ciro', groups: ['sga', 'SISU'] },
  { id: 'u4', name: 'Dani' },
];
export const TRASPASADA = { ok: true };
export const ANOTADA = { id: 'n1' };
export const RUTAS_DEL_BRIDGE = {
  'GET /api/issues/teammates': () => ({ status: 200, body: { teammates: COMPANEROS } }),
  'POST /api/issues/INC%201%2Fx/transfer': () => ({ status: 200, body: TRASPASADA }),
  'POST /api/issues/INC%201%2Fx/notes': () => ({ status: 200, body: ANOTADA }),
  'POST /api/issues/INC2/transfer': () => ({ status: 403, body: { error: 'Solo puedes traspasar tus incidencias.' } }),
};
export const COMPLETO = { mode: 'person', to: 'u1', team: '', comment: ' Lleva dos llamadas. ' };
export const AVISO_EQUIPO = 'Traspaso a Telecomunicaciones anotado en Seguimiento. Aún no llega a Remedy: irá por SIGLO cuando lo conectemos.';
