import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comoTitulo, conRaya, decimal, duracion, duracionConSigno, enEspanol, enPorcentaje, fechaCorta, numero } from '../ayudantes-formato.js';
import { MESES } from '../constantes-formato.js';
import { enZona } from './ayudantes-zona.js';

test('una duración en minutos: sin dato, una raya; en minutos por debajo de una hora', () => {
  assert.deepEqual([null, undefined, 0, 15, 45, 54, 59.4].map(duracion), ['—', '—', '0 min', '15 min', '45 min', '54 min', '59 min']);
});

test('en horas hasta casi un día: con un decimal como mucho hasta las 10 h y sin decimales desde ahí', () => {
  assert.deepEqual([59.6, 60, 90, 576, 590, 595, 599, 600, 1296, 1409].map(duracion), ['1 h', '1 h', '1,5 h', '9,6 h', '9,8 h', '9,9 h', '10 h', '10 h', '22 h', '23 h']);
});

test('desde las 23 h y media, en días y horas; si sobra menos de una hora, en días y minutos', () => {
  assert.deepEqual([1410, 1439, 1440, 1470, 1499, 1499.6, 1500, 2592, 4813, 7 * 1440].map(duracion), ['1 día', '1 día', '1 día', '1 día 30 min', '1 día 59 min', '1 día 1 h', '1 día 1 h', '1 día 19 h', '3 días 8 h', '7 días']);
});

test('las horas que sobran y redondean a 24 pasan al día siguiente', () => {
  assert.equal(duracion(2 * 1440 + 23.7 * 60), '3 días');
});

test('cifras redondeadas con los miles separados y porcentajes con o sin decimal', () => {
  assert.deepEqual([numero(12345.6), numero(2.4), decimal(2), decimal(2.56), enPorcentaje(0.4567), enPorcentaje(0.4567, 1), enPorcentaje(1)], ['12.346', '2', '2,0', '2,6', '46 %', '45,7 %', '100 %']);
});

test('la fecha corta, en UTC y con dos cifras en el día y el mes', () => {
  assert.deepEqual([fechaCorta(Date.UTC(2026, 0, 5)), fechaCorta(Date.UTC(2026, 10, 15, 23, 59))], ['05/01/2026', '15/11/2026']);
});

test('la fecha corta es la del día en UTC aunque en la hora local ya sea otro día, otro mes y otro año', () => {
  assert.deepEqual(enZona('Europe/Madrid', () => [fechaCorta(Date.UTC(2026, 11, 31, 23, 30)), fechaCorta(Date.UTC(2026, 10, 30, 23, 30))]), ['31/12/2026', '30/11/2026']);
  assert.deepEqual(enZona('America/New_York', () => [fechaCorta(Date.UTC(2027, 0, 1, 3, 0)), fechaCorta(Date.UTC(2026, 11, 1, 2, 0))]), ['01/01/2027', '01/12/2026']);
});

test('lo que da Remedy en inglés, en español; lo desconocido, tal cual; lo vacío, «(sin dato)»', () => {
  assert.deepEqual([enEspanol('IN_PROGRESS'), enEspanol('CRITICAL'), enEspanol('OTRO_ESTADO'), enEspanol('')], ['En curso', 'Crítica', 'OTRO_ESTADO', '(sin dato)']);
});

test('un código de Remedy como título; lo vacío, «(sin dato)»', () => {
  assert.deepEqual([comoTitulo('CLIENT_ACTION_REQUIRED'), comoTitulo(''), comoTitulo('a')], ['Client action required', '(sin dato)', 'A']);
});

test('los meses, cortos y en orden', () => {
  assert.deepEqual([MESES.length, MESES[0], MESES[11]], [12, 'ene', 'dic']);
});

test('con raya si no hay cifra: un cero sí se escribe', () => {
  assert.deepEqual([conRaya(numero)(null), conRaya(numero)(undefined), conRaya(numero)(0), conRaya(numero)(12345)], ['—', '—', '0', '12.345']);
});

test('una duración con signo: lo que sube con +, lo que baja con −, lo que redondea a cero sin signo y sin dato una raya', () => {
  assert.deepEqual([90, -90, 0.2, -0.3, null].map(duracionConSigno), ['+1,5 h', '−1,5 h', '0 min', '0 min', '—']);
});
