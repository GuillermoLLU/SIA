export const AHORA = new Date('2026-10-29T12:00:00');
export const API_BASE = 'http://bridge.test/api';
export const CABECERAS = { Authorization: 'Bearer prueba' };
export const CON_CUERPO = { 'Content-Type': 'application/json', ...CABECERAS };
export const ANOTADA = { id: 'n1' };
export const COMPANEROS = [{ id: 'u1', name: 'Ana', groups: ['SGA'] }, { id: 'u2', name: 'Bea' }];
export const RUTAS_DEL_BRIDGE = {
  'POST /api/issues/INC%201%2Fx/notes': () => ({ status: 200, body: ANOTADA }),
  'GET /api/issues/teammates': () => ({ status: 200, body: { teammates: COMPANEROS } }),
  'POST /api/issues/INC2/notes': () => ({ status: 403, body: { error: 'Solo puedes anotar tus incidencias.' } }),
};
export const VENTANA = '<form data-marca="ventana"><input name="motivo" value="Sin red" /><textarea name="comment"> Lleva dos días </textarea><p class="iss-act-err" data-marca="aviso" hidden></p></form><form data-marca="vacia"><p class="iss-act-err"></p></form>';
export const TRASPASO = { from: 'Luis <x>', at: '2026-10-29T10:30:00', reason: 'Es de <tu> centro.' };
export const DE_SGA = { id: 'INC1', sisu: false };
export const DE_SISU = { id: 'INC2', sisu: true };
