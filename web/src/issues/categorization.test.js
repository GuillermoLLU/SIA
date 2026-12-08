import test from 'node:test';
import assert from 'node:assert/strict';
import { levelOptions, missingLevels, missingLabels, choose, initialValues, categorizationFormHtml, fieldName, parseField, serviceTypeLabel } from './categorization.js';

const PRODUCT = [
  ['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN'],
  ['AYS BR', 'ECOM CADENAS', 'ORDERS', '453-GESTIÓN'],
  ['AYS PL', 'ECOM ZARA', '', ''],
];
const OPERATIONAL = [['BUG DEL SISTEMA'], ['TAREA PROGRAMADA'], ['TECAD'], ['RARA']];
const CATALOG = { product: PRODUCT, operational: OPERATIONAL };
const DATA = { base: '100297 Alta ECOM CADENAS BR 287', titleMax: 66, serviceType: 'User Service Restoration', editable: true, catalog: CATALOG };
const FULL = { title: 'Fallo <PDA>', product: ['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN'], operational: ['BUG DEL SISTEMA'] };
// el desplegable de un nivel: desde su campo oculto hasta el final de su lista
const pickerOf = (html, group, k) => {
  const at = html.indexOf(`name="${fieldName(group, k)}"`);
  return html.slice(at, html.indexOf('</ul>', at));
};

test('levelOptions y missingLevels: en cascada, como en el bridge', () => {
  assert.deepEqual(levelOptions(PRODUCT, ['AYS BR', '', '', ''], 2), []);
  assert.deepEqual(levelOptions(PRODUCT, ['AYS BR', 'ECOM CADENAS', '', ''], 2), ['ORDERS', 'PACKING']);
  assert.deepEqual(missingLevels(PRODUCT, ['AYS BR', '', '', '']), [1, 2, 3]);
  assert.deepEqual(missingLevels(PRODUCT, ['AYS PL', 'ECOM ZARA', '', '']), []);
  assert.deepEqual(missingLabels(CATALOG, { product: ['AYS BR', 'ECOM CADENAS', '', ''], operational: [''] }),
    ['Producto · Nivel 3', 'Producto · Nombre de producto', 'Categoría operacional']);
});

test('choose: vacía lo de debajo y elige solo lo que tiene una única opción', () => {
  assert.deepEqual(choose(PRODUCT, ['AYS PL', 'ECOM ZARA', '', ''], 0, 'AYS BR'), ['AYS BR', 'ECOM CADENAS', '', ''], 'ECOM CADENAS es la única');
  assert.deepEqual(choose(PRODUCT, ['AYS BR', 'ECOM CADENAS', '', ''], 2, 'PACKING'), ['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN']);
  assert.deepEqual(choose(PRODUCT, ['AYS BR', 'ECOM CADENAS', 'PACKING', '453-GESTIÓN'], 0, ''), ['', '', '', '']);
});

test('initialValues: lo que tiene la issue, con el nombre de producto como cuarto nivel', () => {
  assert.deepEqual(initialValues({ categorization: { product: ['A', 'B', 'C'], productName: 'N', operational: 'O' } }, 't'), { title: 't', product: ['A', 'B', 'C', 'N'], operational: ['O'] });
  assert.deepEqual(initialValues({}, ''), { title: '', product: ['', '', '', ''], operational: [''] });
});

test('el nombre de cada campo dice su grupo y su nivel', () => {
  assert.equal(fieldName('operational', 0), 'cat:operational:0');
  assert.deepEqual(parseField('cat:product:3'), { group: 'product', k: 3 });
  assert.equal(parseField('title'), null);
});

test('el formulario: título tras la base, desplegables con lo elegido, sin opciones deshabilitado y todo escapado', () => {
  const html = categorizationFormHtml({ data: DATA, values: FULL });
  assert.match(html, /<span>100297 Alta ECOM CADENAS BR 287 - <\/span><input name="title" type="text" maxlength="66" value="Fallo &lt;PDA&gt;"/);
  assert.match(pickerOf(html, 'product', 2), /value="PACKING">[\s\S]*data-pick-opt="PACKING" aria-selected="true"/);
  assert.match(pickerOf(html, 'product', 2), /value="PACKING">/);
  assert.match(pickerOf(categorizationFormHtml({ data: DATA, values: { ...FULL, product: ['AYS PL', 'ECOM ZARA', '', ''] } }), 'product', 2), /<button type="button"[^>]* disabled><span data-pick-label class="pick-ph">Sin opciones en el catálogo<\/span>/);
  assert.equal((html.match(/name="cat:operational:/g) || []).length, 1, 'la operacional, un solo desplegable');
  assert.doesNotMatch(html, /Falta por cubrir/);
  assert.match(html, /<button class="lab-btn primary" type="submit">Guardar en Remedy<\/button>/);
});

test('las operacionales: por tipo, con su criterio en el tooltip; TECAD no se puede elegir; las que no se conocen, en Otras', () => {
  const list = pickerOf(categorizationFormHtml({ data: DATA, values: FULL }), 'operational', 0);
  assert.match(list, /class="pick-group">Incidencia<\/li><li role="option" data-pick-opt="BUG DEL SISTEMA" aria-selected="true" title="Fallo de la aplicación SGA/);
  assert.match(list, /data-pick-opt="TECAD" aria-selected="false" aria-disabled="true" title="Reservada a las autodetecciones de TEC: no debe usarse\.">/);
  assert.match(list, /class="pick-group">Petición<\/li><li role="option" data-pick-opt="TAREA PROGRAMADA"/);
  assert.match(list, /class="pick-group">Otras<\/li><li role="option" data-pick-opt="RARA" aria-selected="false">RARA/);
});

test('cada nivel lleva su explicación en un icono, y la operacional elegida, lo que significa debajo', () => {
  const html = categorizationFormHtml({ data: DATA, values: FULL });
  assert.match(html, /<span>Nivel 1 <span class="iss-tip" tabindex="0" aria-label="Almacén \(empiezan por AYS\)\./);
  assert.match(html, /<span>Nombre de producto <span class="iss-tip"[^>]*aria-label="Producto: Gestión, Electromecánico, PLC/);
  assert.match(html, /<small class="iss-cat-hint">Fallo de la aplicación SGA que requiere corrección/);
});

test('el formulario: lo que falta lo dice y no deja guardar; lo que no está en el catálogo se ve marcado', () => {
  const html = categorizationFormHtml({ data: DATA, values: { ...FULL, product: ['AYS BR', 'VIEJO', '', ''] } });
  assert.match(html, /Falta por cubrir: Producto · Nivel 2, Producto · Nivel 3, Producto · Nombre de producto\./);
  assert.match(pickerOf(html, 'product', 1), /class="pick-group">No disponible para este ticket<\/li><li role="option" data-pick-opt="VIEJO" aria-selected="true">/);
  assert.match(html, /type="submit" disabled>Guardar en Remedy/);
});

test('el formulario: de otra persona, todo deshabilitado y sin guardar; guardando y con error, se dice', () => {
  const other = categorizationFormHtml({ data: { ...DATA, editable: false }, values: FULL });
  assert.match(other, /<input name="title"[^>]* disabled \/>/);
  assert.match(pickerOf(other, 'product', 0), /<button type="button"[^>]* disabled>/);
  assert.doesNotMatch(other, /type="submit"/);
  assert.match(other, /Solo se edita en una incidencia de tu mesa/);
  const saving = categorizationFormHtml({ data: DATA, values: FULL, saving: true, error: 'Remedy: <no>' });
  assert.match(saving, /type="submit" disabled>Guardando…/);
  assert.match(saving, /<p class="iss-act-err">Remedy: &lt;no&gt;<\/p>/);
});

test('el tipo del ticket, en español, arriba de la pestaña', () => {
  assert.match(categorizationFormHtml({ data: DATA, values: FULL }), /<p class="iss-cat-type"><span class="iss-low">Tipo de ticket<\/span> Incidencia · restauración del servicio de usuario<\/p>/);
  assert.equal(serviceTypeLabel('User Service Request'), 'Petición de servicio de usuario');
  assert.equal(serviceTypeLabel('Otro tipo'), 'Otro tipo');
  assert.equal(serviceTypeLabel(''), 'Sin tipo en Remedy');
});

test('BUG DEL SISTEMA: puesta al escalar (data.bug), la operacional bloqueada y explicada; sin su ticket, se pide cambiarla', () => {
  const bug = categorizationFormHtml({ data: { ...DATA, bug: true, catalog: { product: PRODUCT, operational: [['BUG DEL SISTEMA']] } }, values: FULL });
  assert.match(pickerOf(bug, 'operational', 0), /<button type="button"[^>]* disabled>/);
  assert.doesNotMatch(pickerOf(bug, 'product', 0), /<button type="button"[^>]* disabled>/, 'el producto, sí');
  assert.match(bug, /La puso SIA al escalar a un N3 o al unirla a su escalado: no se cambia a mano/);
  const loose = categorizationFormHtml({ data: { ...DATA, catalog: { product: PRODUCT, operational: [['TAREA PROGRAMADA']] } }, values: FULL });
  assert.match(loose, /escalado a un N3 \(etiqueta ITD y su ticket en el número de proveedor\)/);
  assert.doesNotMatch(categorizationFormHtml({ data: DATA, values: { ...FULL, operational: ['TAREA PROGRAMADA'] } }), /ticket de N3|no se cambia a mano/);
});
