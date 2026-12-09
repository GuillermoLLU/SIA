import { test } from 'node:test';
import assert from 'node:assert/strict';
import { campoDe, elegir, gruposOperacionales, lineasFijas, loQueFalta, nivelesQueFaltan, nombreDelCampo, opcionesDelNivel, pistaDelBug, tipoDeTicket, valoresDe } from '../ayudantes-reglas.js';
import { CATALOGO, ISSUE, PRODUCTO, VALORES } from './constantes.js';

test('las opciones de cada nivel, en cascada, sin repetir, sin vacías y por orden', () => {
  assert.deepEqual([
    opcionesDelNivel(PRODUCTO, ['', '', '', ''], 0),
    opcionesDelNivel(PRODUCTO, ['AYS BR', '', '', ''], 1),
    opcionesDelNivel(PRODUCTO, ['AYS BR', 'ECOM CADENAS', '', ''], 2),
    opcionesDelNivel(PRODUCTO, ['AYS PL', 'ECOM ZARA', '', ''], 2),
  ], [['AYS BR', 'AYS PL'], ['ECOM CADENAS', 'ECOM ZARA'], ['ORDERS', 'PACKING'], []]);
});

test('lo que falta: todo nivel con opciones sin elegir o con algo que no está, y desde ahí los de debajo con opciones; uno sin opciones, vacío', () => {
  assert.deepEqual([
    nivelesQueFaltan(PRODUCTO, VALORES.product),
    nivelesQueFaltan(PRODUCTO, ['AYS PL', 'ECOM ZARA', '', '']),
    nivelesQueFaltan(PRODUCTO, ['AYS BR', 'ECOM CADENAS', '', '']),
    nivelesQueFaltan(PRODUCTO, ['AYS BR', 'OTRO', '', '']),
    nivelesQueFaltan(PRODUCTO, ['AYS PL', 'ECOM ZARA', 'X', '']),
    nivelesQueFaltan(PRODUCTO, ['AYS BR', 'OTRO', 'PACKING', 'GESTION']),
  ], [[], [], [2, 3], [1, 2, 3], [2], [1, 2, 3]]);
});

test('lo que falta de todo, con su nombre', () => {
  assert.deepEqual([loQueFalta(CATALOGO, VALORES), loQueFalta(CATALOGO, { product: ['AYS BR', '', '', ''], operational: [''] })], [[], ['Producto · Nivel 2', 'Producto · Nivel 3', 'Producto · Nombre de producto', 'Categoría operacional']]);
});

test('el tipo de ticket en español; uno que no se conoce, tal cual; sin tipo, que no lo tiene', () => {
  assert.deepEqual(['User Service Request', 'User Service Restoration', 'Otro tipo', ''].map(tipoDeTicket), ['Petición de servicio de usuario', 'Incidencia · restauración del servicio de usuario', 'Otro tipo', 'Sin tipo en Remedy']);
});

test('elegir vacía lo de debajo y elige solo lo que solo tiene una opción', () => {
  assert.deepEqual([
    elegir(PRODUCTO, VALORES.product, 0, 'AYS PL'),
    elegir(PRODUCTO, VALORES.product, 1, 'ECOM ZARA'),
    elegir(PRODUCTO, ['AYS BR', '', '', ''], 1, 'ECOM CADENAS'),
    elegir(PRODUCTO, VALORES.product, 2, 'ORDERS'),
  ], [['AYS PL', 'ECOM ZARA', '', ''], ['AYS BR', 'ECOM ZARA', 'PACKING', 'GESTION'], ['AYS BR', 'ECOM CADENAS', '', ''], ['AYS BR', 'ECOM CADENAS', 'ORDERS', 'GESTION']]);
});

test('los valores de la issue, con su título; sin categorización, vacíos', () => {
  assert.deepEqual([valoresDe(ISSUE, 'Fallo'), valoresDe({}, '')], [VALORES, { title: '', product: ['', '', '', ''], operational: [''] }]);
});

test('el nombre del campo de cada nivel, y de qué nivel es uno; otro campo, de ninguno', () => {
  assert.deepEqual([nombreDelCampo('product', 2), campoDe('cat:product:2'), campoDe('cat:operational:0'), campoDe('title'), campoDe('cat:otro:1'), campoDe('xcat:product:1'), campoDe('cat:product:12')], [
    'cat:product:2', { grupo: 'product', k: 2 }, { grupo: 'operational', k: 0 }, null, null, null, null,
  ]);
});

test('las operacionales por tipo, con lo que significa cada una; las que no se conocen, en Otras; TECAD, sin poder elegirla', () => {
  const grupos = gruposOperacionales(['BUG DEL SISTEMA', 'RARA', 'TECAD', 'USUARIOS']);
  assert.deepEqual(grupos.map(({ label, options }) => [label, options.map(({ value, disabled }) => [value, disabled])]), [
    ['Incidencia', [['BUG DEL SISTEMA', false], ['TECAD', true]]], ['Petición', [['USUARIOS', false]]], ['Otras', [['RARA', false]]],
  ]);
  assert.deepEqual([grupos[2].options[0].hint, grupos[1].options[0].label, gruposOperacionales([])], [undefined, 'USUARIOS', []]);
  assert.match(grupos[0].options[0].hint, /^Fallo de la aplicación SGA/);
});

test('lo que ya tiene, para verlo; de una foto de antes, los niveles de su categoría', () => {
  assert.deepEqual(lineasFijas(ISSUE), [
    { titulo: 'Categorización de producto', lineas: [['Nivel 1', 'AYS BR'], ['Nivel 2', 'ECOM CADENAS'], ['Nivel 3', 'PACKING'], ['Nombre de producto', 'GESTION']] },
    { titulo: 'Categorización operacional', lineas: [['Categoría', 'BUG DEL SISTEMA']] },
  ]);
  assert.deepEqual([lineasFijas({ category: 'ECOM › EWMS' })[0].lineas.map(([, valor]) => valor), lineasFijas({})[0].lineas.map(([, valor]) => valor)], [['ECOM', 'EWMS', '', ''], ['', '', '', '']]);
});

test('lo de BUG DEL SISTEMA: puesta por SIA, que no se cambia; elegida sin estar escalada, que se elija otra; si no, nada', () => {
  assert.equal(pistaDelBug({ bug: true }, 'BUG DEL SISTEMA'), 'La puso SIA al escalar a un N3 o al unirla a su escalado: no se cambia a mano.');
  assert.equal(pistaDelBug({ bug: false }, 'BUG DEL SISTEMA'), 'Un bug del sistema necesita estar escalado a un N3 (etiqueta ITD y su ticket en el número de proveedor): lo pone SIA al escalar. Elige otra.');
  assert.deepEqual([pistaDelBug({}, 'TEC'), pistaDelBug({}, '')], ['', '']);
});
