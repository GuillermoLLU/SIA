export const API_BASE = 'http://bridge.test/api';
export const HTML = '<div data-marca="mesa"><input name="otro" /><form data-act-form="otra"></form></div>';
export const CABECERAS = { Authorization: 'Bearer prueba' };
export const CON_CUERPO = { 'Content-Type': 'application/json', ...CABECERAS };
export const ANOTADA = { id: 'n1', at: '2026-10-28T14:21:00.000Z' };
export const RUTAS_DEL_BRIDGE = { 'POST /api/issues/INC%201%2Fx/notes': () => ({ status: 200, body: ANOTADA }), 'POST /api/issues/INC2/notes': () => ({ status: 403, body: { error: 'Solo puedes anotar tus incidencias.' } }) };
export const ENTRADAS = [
  { kind: 'note', tag: 'CALLKO', text: '+90 212 555 0143' },
  { kind: 'note', tag: 'CALLOK', text: '+90 212 555 0199 Hablado.' },
  { kind: 'note', tag: 'ANALISIS', text: '+90 000 000 0000 no es una llamada' },
  { kind: 'move', type: 'claimed', tag: 'CALLOK', text: '+90 111 111 1111' },
];
export const SIN_TELEFONO = [{ kind: 'note', tag: 'CALLKO', text: 'sin teléfono' }, { kind: 'note', tag: 'CALLOK', text: '' }];
export const CON_CONTACTO = 'Contact Phone: 05379549605\n\nHello,';
export const AVISO_ATENDIDA = 'Llamada registrada en Seguimiento. Aún no llega a Remedy: irá por SIGLO cuando lo conectemos.';
export const AVISO_SIN_RESPUESTA = 'Intento de llamada registrado en Seguimiento. Aún no llega a Remedy: irá por SIGLO cuando lo conectemos.';
