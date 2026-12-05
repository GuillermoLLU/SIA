import test from 'node:test';
import assert from 'node:assert/strict';
import { levelOptions, missingLevels, missingLabels, choose, initialValues, categorizationFormHtml } from './categorization.js';

const PRODUCT = [
  ['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN'],
  ['AYS BR', 'ECOM CADENAS', 'ORDERS', '453-GESTIÓN'],
  ['AYS PL', 'ECOM ZARA', '', ''],
];
const OPERATIONAL = [['', '', 'BUG DEL SISTEMA'], ['', '', 'DATOS MAESTROS']];
const CATALOG = { product: PRODUCT, operational: OPERATIONAL };
const DATA = { base: '100297 Alta ECOM CADENAS BR 287', titleMax: 66, editable: true, catalog: CATALOG };
const FULL = { title: 'Fallo <PDA>', product: ['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN'], operational: ['', '', 'BUG DEL SISTEMA'] };

test('levelOptions y missingLevels: en cascada, como en el bridge', () => {
  assert.deepEqual(levelOptions(PRODUCT, ['AYS BR', '', '', ''], 2), []);
  assert.deepEqual(levelOptions(PRODUCT, ['AYS BR', 'ECOM CADENAS', '', ''], 2), ['ORDERS', 'PACKING']);
  assert.deepEqual(missingLevels(PRODUCT, ['AYS BR', '', '', '']), [1, 2, 3]);
  assert.deepEqual(missingLevels(PRODUCT, ['AYS PL', 'ECOM ZARA', '', '']), []);
  assert.deepEqual(missingLabels(CATALOG, { product: ['AYS BR', 'ECOM CADENAS', '', ''], operational: ['', '', ''] }),
    ['Producto · Nivel 3', 'Producto · Nombre de producto', 'Operacional · Nivel 3']);
});

test('choose: vacía lo de debajo y elige solo lo que tiene una única opción', () => {
  assert.deepEqual(choose(PRODUCT, ['AYS PL', 'ECOM ZARA', '', ''], 0, 'AYS BR'), ['AYS BR', 'ECOM CADENAS', '', ''], 'ECOM CADENAS es la única');
  assert.deepEqual(choose(PRODUCT, ['AYS BR', 'ECOM CADENAS', '', ''], 2, 'PACKING'), ['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN']);
  assert.deepEqual(choose(PRODUCT, ['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN'], 0, ''), ['', '', '', '']);
});

test('initialValues: lo que tiene la issue, con el nombre de producto como cuarto nivel', () => {
  assert.deepEqual(initialValues({ categorization: { product: ['A', 'B', 'C'], productName: 'N', operational: ['', '', 'O'] } }, 't'), { title: 't', product: ['A', 'B', 'C', 'N'], operational: ['', '', 'O'] });
  assert.deepEqual(initialValues({}, ''), { title: '', product: ['', '', '', ''], operational: ['', '', ''] });
});

test('el formulario: título tras la base, desplegables con lo elegido, sin opciones deshabilitado y todo escapado', () => {
  const html = categorizationFormHtml({ data: DATA, values: FULL });
  assert.match(html, /<span>100297 Alta ECOM CADENAS BR 287 - <\/span><input name="title" type="text" maxlength="66" value="Fallo &lt;PDA&gt;"/);
  assert.match(html, /data-cat-group="product" data-cat-level="2">[\s\S]*?<option value="PACKING" selected>PACKING<\/option>/);
  assert.match(html, /data-cat-group="operational" data-cat-level="0" disabled>\s*<option value="">Sin opciones en el catálogo<\/option>/);
  assert.doesNotMatch(html, /Falta por cubrir/);
  assert.match(html, /<button class="lab-btn primary" type="submit">Guardar en Remedy<\/button>/);
});

test('el formulario: lo que falta lo dice y no deja guardar; lo que no está en el catálogo se ve marcado', () => {
  const html = categorizationFormHtml({ data: DATA, values: { ...FULL, product: ['AYS BR', 'VIEJO', '', ''] } });
  assert.match(html, /Falta por cubrir: Producto · Nivel 2, Producto · Nivel 3, Producto · Nombre de producto\./);
  assert.match(html, /<option value="VIEJO" selected>VIEJO \(no está en el catálogo\)<\/option>/);
  assert.match(html, /type="submit" disabled>Guardar en Remedy/);
});

test('el formulario: de otra persona, todo deshabilitado y sin guardar; guardando y con error, se dice', () => {
  const other = categorizationFormHtml({ data: { ...DATA, editable: false }, values: FULL });
  assert.match(other, /<input name="title"[^>]* disabled \/>/);
  assert.doesNotMatch(other, /type="submit"/);
  assert.match(other, /Solo se edita en una incidencia de tu mesa/);
  const saving = categorizationFormHtml({ data: DATA, values: FULL, saving: true, error: 'Remedy: <no>' });
  assert.match(saving, /type="submit" disabled>Guardando…/);
  assert.match(saving, /<p class="iss-act-err">Remedy: &lt;no&gt;<\/p>/);
});
