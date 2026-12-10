export const API_BASE = 'http://bridge.test/api';
export const ID = 'INC000027680016';
export const HTML = '<div data-marca="mesa"><div data-wpanel="notes"></div><p data-marca="fuera">Fuera</p><form data-marca="otro-formulario"><textarea data-marca="otra-caja"></textarea></form></div>';
export const RUTAS = { [`POST /api/issues/${ID}/notes`]: () => ({ status: 200, body: { id: 'n1' } }) };
export const NOTA = '  La PDA 3 vuelve a coger red.  ';
