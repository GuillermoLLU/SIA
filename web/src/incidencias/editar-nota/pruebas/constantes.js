export const API_BASE = 'http://bridge.test/api';
export const CABECERAS = { Authorization: 'Bearer prueba' };
export const CON_CUERPO = { 'Content-Type': 'application/json', ...CABECERAS };
export const ID = 'INC1';
export const NOTA_CON_CAJA = '<li class="iss-feed-item nt-item" data-note-key="n7"><div class="iss-feed-body" data-marca="cuerpo-de-n7"><header><button type="button" data-edit-note="n7">Editar</button></header><div class="iss-feed-text nt-box nt-folded" data-note-fold>Hola…</div></div></li>';
export const LLAMADA_SIN_CAJA = '<li class="iss-feed-item nt-ev nt-call" data-note-key="n8"><div class="iss-feed-body" data-marca="cuerpo-de-n8"><header><button type="button" data-edit-note="n8">Editar</button></header></div></li>';
export const HTML = `<div data-marca="mesa"><ol data-marca="notas">${NOTA_CON_CAJA}${LLAMADA_SIN_CAJA}</ol><p data-marca="fuera">Fuera</p><form data-marca="otro-formulario"><textarea data-marca="otra-caja"></textarea></form></div>`;
export const NOTAS = { n7: { id: 7, text: 'Hola. <b>Adiós</b>' }, n8: { id: 8, text: '+34 600 111 222' } };
export const RUTAS = { 'PUT /api/issues/INC1/notes/7': () => ({ status: 200, body: { ok: true } }), 'PUT /api/issues/INC1/notes/8': () => ({ status: 200, body: { ok: true } }) };
export const RUTAS_DEL_BRIDGE = {
  'PUT /api/issues/INC%201%2Fx/notes/7': () => ({ status: 200, body: { ok: true } }),
  'PUT /api/issues/INC2/notes/9': () => ({ status: 403, body: { error: 'Una nota solo se puede editar durante las 24 horas siguientes a escribirla.' } }),
};
