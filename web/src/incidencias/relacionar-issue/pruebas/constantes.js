export const API_BASE = 'http://bridge.test/api';
export const CABECERAS = { Authorization: 'Bearer prueba' };
export const CON_CUERPO = { 'Content-Type': 'application/json', ...CABECERAS };
export const FAMILIA = { parent: { id: 'INC4' }, children: [{ id: 'INC7', source: 'sia' }] };
export const FORMULARIO = '<form class="iss-relate" data-relacionar data-issue="INC7" novalidate><input name="with" data-marca="codigo-a-relacionar"><button type="submit" data-marca="relacionar">Relacionar</button><p class="iss-relate-err" data-marca="error-de-relacionar" hidden></p></form>';
export const HTML = `<div data-marca="mesa">${FORMULARIO}<form data-marca="otro-formulario"><input data-marca="otra-caja"></form></div>`;
export const RUTAS = { 'POST /api/issues/INC7/links': () => ({ status: 200, body: { family: FAMILIA } }) };
export const RUTAS_DEL_BRIDGE = {
  'POST /api/issues/INC%201%2Fx/links': () => ({ status: 200, body: { family: FAMILIA } }),
  'POST /api/issues/INC2/links': () => ({ status: 400, body: { error: 'Esa incidencia no está en la foto.' } }),
};
