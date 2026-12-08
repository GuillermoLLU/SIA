import test from 'node:test';
import assert from 'node:assert/strict';
import { splitTitle, summaryOf, titleMax, catalogRows, levelOptions, missingLevels, cleanCategorization, categorizationValues, PRODUCT_FIELDS, SUMMARY_MAX } from './categorization.js';

const PRODUCT = [
  ['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN'],
  ['AYS BR', 'ECOM CADENAS', 'ORDERS', '453-GESTIÓN'],
  ['AYS BR', 'ECOM ZARA', 'PACKING', ''],
  ['AYS PL', 'ECOM ZARA', '', ''],
];
const OPERATIONAL = [['BUG DEL SISTEMA'], ['DATOS MAESTROS']];
const CATALOG = { product: PRODUCT, operational: OPERATIONAL };
const SUMMARY = '100297 Alta ECOM CADENAS BR 287';

test('splitTitle: el título es lo que va tras el primer « - »; sin él, todo es base', () => {
  assert.deepEqual(splitTitle(`${SUMMARY} - Fallo botón escáner - PDA`), { base: SUMMARY, title: 'Fallo botón escáner - PDA' });
  assert.deepEqual(splitTitle(SUMMARY), { base: SUMMARY, title: '' });
  assert.equal(summaryOf(SUMMARY, 'Fallo'), `${SUMMARY} - Fallo`);
  assert.equal(summaryOf(SUMMARY, ''), SUMMARY);
  assert.equal(titleMax(SUMMARY), SUMMARY_MAX - SUMMARY.length - 3);
});

test('catalogRows: las entradas de Remedy como filas, con vacío en lo que no hay', () => {
  assert.deepEqual(catalogRows([{ 'Product Categorization Tier 1': 'AYS BR', 'Product Name': null }], PRODUCT_FIELDS), [['AYS BR', '', '', '']]);
});

test('levelOptions: en cascada, sin repetir, sin vacías y por orden', () => {
  assert.deepEqual(levelOptions(PRODUCT, ['', '', '', ''], 0), ['AYS BR', 'AYS PL']);
  assert.deepEqual(levelOptions(PRODUCT, ['AYS BR', '', '', ''], 1), ['ECOM CADENAS', 'ECOM ZARA']);
  assert.deepEqual(levelOptions(PRODUCT, ['AYS BR', 'ECOM CADENAS', '', ''], 2), ['ORDERS', 'PACKING']);
  assert.deepEqual(levelOptions(PRODUCT, ['AYS PL', 'ECOM ZARA', '', ''], 2), [], 'sin nivel 3 en el catálogo');
  assert.deepEqual(levelOptions(OPERATIONAL, [''], 0), ['BUG DEL SISTEMA', 'DATOS MAESTROS'], 'la operacional, una sola categoría');
});

test('missingLevels: falta todo nivel con opciones sin elegir o con algo que no está; uno sin opciones, vacío', () => {
  const labels = ['n1', 'n2', 'n3', 'nombre'];
  assert.deepEqual(missingLevels(PRODUCT, ['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN'], labels), []);
  assert.deepEqual(missingLevels(PRODUCT, ['AYS PL', 'ECOM ZARA', '', ''], labels), [], 'lo que no tiene opciones no se pide');
  assert.deepEqual(missingLevels(PRODUCT, ['AYS BR', 'ECOM CADENAS', '', ''], labels), ['n3', 'nombre']);
  assert.deepEqual(missingLevels(PRODUCT, ['AYS BR', 'INVENTADO', '', ''], labels), ['n2', 'n3', 'nombre']);
  assert.deepEqual(missingLevels(PRODUCT, ['AYS PL', 'ECOM ZARA', 'X', ''], labels), ['n3'], 'algo donde no hay opciones');
});

test('cleanCategorization: textos recortados; listas del largo que toca o se rechaza', () => {
  assert.deepEqual(cleanCategorization({ title: ' Fallo ', product: [' AYS BR ', 'a', 'b', null], operational: [' c '] }),
    { title: 'Fallo', product: ['AYS BR', 'a', 'b', ''], operational: ['c'] });
  for (const bad of [{}, { product: ['a'], operational: [''] }, { product: ['', '', '', ''], operational: ['', '', ''] }, { product: ['', '', '', ''], operational: 'x' }]) {
    assert.throws(() => cleanCategorization(bad), (e) => e.status === 400);
  }
});

test('categorizationValues: todo cubierto → los valores de Remedy, con el título tras la base del resumen', () => {
  const values = categorizationValues({ title: 'Fallo PDA', product: ['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN'], operational: ['DATOS MAESTROS'] }, CATALOG, `${SUMMARY} - Título viejo`);
  assert.deepEqual(values, {
    Description: `${SUMMARY} - Fallo PDA`,
    'Product Categorization Tier 1': 'AYS BR', 'Product Categorization Tier 2': 'ECOM CADENAS', 'Product Categorization Tier 3': 'PACKING', 'Product Name': '453-GESTIÓN',
    'Categorization Tier 3': 'DATOS MAESTROS',
  });
  assert.equal(categorizationValues({ title: '', product: ['AYS PL', 'ECOM ZARA', '', ''], operational: ['BUG DEL SISTEMA'] }, CATALOG, `${SUMMARY} - viejo`).Description, SUMMARY, 'sin título, solo la base');
});

test('categorizationValues: lo que falta por cubrir o un título que no cabe se rechaza con su motivo', () => {
  assert.throws(() => categorizationValues({ title: '', product: ['AYS BR', '', '', ''], operational: [''] }, CATALOG, SUMMARY),
    (e) => e.status === 400 && e.message === 'Falta por cubrir: Producto · nivel 2, Producto · nivel 3, Nombre de producto, Categoría operacional.');
  assert.throws(() => categorizationValues({ title: 'x'.repeat(titleMax(SUMMARY) + 1), product: ['AYS PL', 'ECOM ZARA', '', ''], operational: ['TEC'] }, { ...CATALOG, operational: [['TEC']] }, SUMMARY),
    (e) => e.status === 400 && /El título no cabe/.test(e.message));
});

test('catalogFor: un ticket de incidencia, sin las categorías de petición; uno de petición de servicio, solo esas', async () => {
  const { catalogFor, isRequest, REQUEST_CATEGORIES } = await import('./categorization.js');
  const catalog = { product: PRODUCT, operational: [['BUG DEL SISTEMA'], ['USUARIOS'], ['TAREA PROGRAMADA'], ['TEC']] };
  const third = (c) => c.operational.map((r) => r[0]);
  assert.deepEqual(third(catalogFor(catalog, 'User Service Restoration')), ['TEC'], 'sin BUG DEL SISTEMA: no se elige a mano');
  assert.deepEqual(third(catalogFor(catalog, 'Infrastructure Event')), ['TEC']);
  assert.deepEqual(third(catalogFor(catalog, '')), ['TEC'], 'sin tipo, de incidencia');
  assert.deepEqual(third(catalogFor(catalog, '', { bug: true })), ['BUG DEL SISTEMA'], 'un bug escalado: solo la suya');
  assert.deepEqual(third(catalogFor(catalog, 'User Service Request')), ['USUARIOS', 'TAREA PROGRAMADA']);
  // la de producto, con el nombre simulado GESTION para cada producto (sus tres niveles)
  const product = catalogFor(catalog, '').product;
  assert.deepEqual(product.slice(0, PRODUCT.length), PRODUCT, 'lo que traía, igual');
  assert.ok(product.slice(PRODUCT.length).every((r) => r[3] === 'GESTION'), 'y, detrás, con GESTION');
  assert.equal(new Set(product.slice(PRODUCT.length).map((r) => r.slice(0, 3).join('|'))).size, product.length - PRODUCT.length, 'una por producto');
  assert.deepEqual([isRequest('User Service Request'), isRequest(' User Service Request '), isRequest('User Service Restoration')], [true, true, false]);
  assert.equal(REQUEST_CATEGORIES.length, 7);
});
