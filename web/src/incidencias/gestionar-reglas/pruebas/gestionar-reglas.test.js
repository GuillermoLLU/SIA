import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar, tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { pieza as enDialogo } from '../../../ui/pruebas/ayudantes-dialogo.js';
import { sinRed } from '../../../ui/pruebas/ayudantes-red.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { apagados, arrastre, conCajas, elegida, enLaRegla, ficha, hijos, libres, llamadasA, marcados, montar, motivo, nombre, pulsar, reglas } from './ayudantes.js';
import { BASICA, CATALOGO, DE_CODIGO, DE_LA_BASE, ERROR_DEL_NOMBRE, NOMBRE_LARGO, URGENCIAS } from './constantes.js';

test('al entrar: la básica de serie y las del equipo, con la primera elegida, su orden y lo disponible, sin cambios', async (t) => {
  const { host, llamadas } = await montar(t);
  assert.deepEqual(llamadas.map((llamada) => llamada.clave), ['GET /api/backlog/rules']);
  assert.deepEqual(reglas(host), ['Regla básica2 criterios · de serie', 'Urgencias <b>1 criterio']);
  assert.deepEqual([elegida(host).dataset.rule, host.querySelector('[data-name]').value], ['b1', 'Regla básica']);
  assert.deepEqual([enLaRegla(host), libres(host)], [['1Mes en curso', '2Priorizadas'], ['Más antiguas <primero>']]);
  assert.deepEqual([host.querySelector('[data-delete]'), apagados(host)], [null, [true, true]]);
});

test('sin reglas en la base, entra con una nueva', async (t) => {
  const { host } = await montar(t, { 'GET /api/backlog/rules': () => ({ status: 200, body: { criteria: CATALOGO, rules: [] } }) });
  assert.deepEqual([reglas(host), host.querySelector('[data-save]').textContent], [['Nueva reglasin guardar'], 'Crear regla']);
});

test('la básica de código se enseña sin editarla: sus criterios no se mueven', async (t) => {
  const { host } = await montar(t, { 'GET /api/backlog/rules': () => ({ status: 200, body: { criteria: CATALOGO, rules: [DE_CODIGO] } }) });
  assert.deepEqual([host.querySelector(conMarca('regla-de-codigo')).textContent, host.querySelector('[data-name]'), host.querySelector('[data-save]')], ['Regla básica', null, null]);
  await pulsar(ficha(host, 'recent'));
  assert.deepEqual(enLaRegla(host), ['1Mes en curso']);
});

test('si no se pueden cargar, dice el motivo; al volver a entrar, lo intenta otra vez', async (t) => {
  let vueltas = 0;
  const { host, vista } = await montar(t, { 'GET /api/backlog/rules': () => { vueltas += 1; return vueltas === 1 ? sinRed() : { status: 200, body: DE_LA_BASE }; } });
  assert.equal(host.textContent, 'No se pudieron cargar las reglas: Failed to fetch');
  await vista.mostrar();
  assert.equal(reglas(host).length, 2);
});

test('pulsar un criterio lo pasa de la regla a lo disponible y al revés; con Enter o espacio, igual', async (t) => {
  const { host } = await montar(t);
  await pulsar(ficha(host, 'recent'));
  assert.deepEqual([enLaRegla(host), libres(host)], [['1Priorizadas'], ['Mes en curso', 'Más antiguas <primero>']]);
  await pulsar(ficha(host, 'age').lastElementChild);
  assert.deepEqual(enLaRegla(host), ['1Priorizadas', '2Más antiguas <primero>']);
  assert.equal(tecla(ficha(host, 'prio'), 'Enter').defaultPrevented, true);
  assert.equal(tecla(ficha(host, 'recent'), ' ').defaultPrevented, true);
  assert.deepEqual(enLaRegla(host), ['1Más antiguas <primero>', '2Mes en curso']);
  assert.equal(tecla(ficha(host, 'age'), 'a').defaultPrevented, false);
  assert.equal(tecla(host.querySelector('[data-name]'), 'Enter').defaultPrevented, false);
  assert.deepEqual([enLaRegla(host), apagados(host)], [['1Más antiguas <primero>', '2Mes en curso'], [false, false]]);
});

test('con doble clic en un criterio, se mueve solo ese', async (t) => {
  const { host } = await montar(t);
  await pulsar(ficha(host, 'recent'), 1);
  await pulsar(ficha(host, 'prio'), 2);
  assert.deepEqual(enLaRegla(host), ['1Priorizadas']);
});

test('arrastrar un criterio a la regla lo pone en el puesto donde se suelta, con la línea que lo marca', async (t) => {
  const { host } = await montar(t);
  const datos = new window.DataTransfer();
  const inicio = arrastre('dragstart', ficha(host, 'age'), { datos });
  await new Promise((listo) => requestAnimationFrame(listo));
  assert.deepEqual([datos.getData('text/plain'), datos.effectAllowed, ficha(host, 'age').classList.contains('dragging'), inicio.defaultPrevented], ['age', 'move', true, false]);
  conCajas(host);
  const encima = arrastre('dragover', ficha(host, 'prio'), { y: 20 });
  assert.deepEqual([encima.defaultPrevented, encima.dataTransfer.dropEffect, host.querySelector('[data-col="chosen"]').classList.contains('over')], [true, 'move', true]);
  assert.deepEqual(hijos(host.querySelector('[data-chosen]')), ['recent', 'puesto-al-soltar', 'prio']);
  arrastre('dragover', host.querySelector('[data-chosen]'), { y: 500 });
  assert.deepEqual(hijos(host.querySelector('[data-chosen]')), ['recent', 'prio', 'puesto-al-soltar']);
  assert.equal(arrastre('drop', ficha(host, 'prio'), { y: 20 }).defaultPrevented, true);
  assert.deepEqual([enLaRegla(host), libres(host), host.querySelector(conMarca('puesto-al-soltar'))], [['1Mes en curso', '2Más antiguas <primero>', '3Priorizadas'], [], null]);
});

test('en una regla nueva, arrastrar un criterio a la regla vacía lo deja el primero, con la línea en el hueco', async (t) => {
  const { host } = await montar(t);
  await pulsar(host.querySelector('[data-new]'));
  arrastre('dragstart', ficha(host, 'prio'));
  const encima = arrastre('dragover', host.querySelector(conMarca('hueco-de-la-regla')), { y: 5 });
  assert.deepEqual([encima.defaultPrevented, hijos(host.querySelector('[data-chosen]'))], [true, ['hueco-de-la-regla', 'puesto-al-soltar']]);
  assert.equal(arrastre('drop', host.querySelector(conMarca('hueco-de-la-regla')), { y: 5 }).defaultPrevented, true);
  assert.deepEqual([enLaRegla(host), libres(host), host.querySelector(conMarca('hueco-de-la-regla')), apagados(host)], [['1Priorizadas'], ['Mes en curso', 'Más antiguas <primero>'], null, [false, false]]);
});

test('dentro de la regla, un criterio se lleva a otro puesto; soltarlo en lo disponible lo saca', async (t) => {
  const { host } = await montar(t);
  arrastre('dragstart', ficha(host, 'prio'));
  conCajas(host);
  arrastre('dragover', ficha(host, 'recent'), { y: 5 });
  arrastre('drop', ficha(host, 'recent'), { y: 5 });
  assert.deepEqual(enLaRegla(host), ['1Priorizadas', '2Mes en curso']);
  arrastre('dragstart', ficha(host, 'recent'));
  const fuera = arrastre('dragover', host.querySelector('[data-free]'), { y: 5 });
  assert.deepEqual([fuera.defaultPrevented, host.querySelector('[data-col="free"]').classList.contains('over'), host.querySelector(conMarca('puesto-al-soltar'))], [true, true, null]);
  arrastre('drop', host.querySelector('[data-free]'), { y: 5 });
  assert.deepEqual([enLaRegla(host), libres(host)], [['1Priorizadas'], ['Mes en curso', 'Más antiguas <primero>']]);
});

test('al acabar de arrastrar, sin soltar en una columna, todo queda como estaba y sin marcas', async (t) => {
  const { host } = await montar(t);
  arrastre('dragstart', ficha(host, 'age'));
  await new Promise((listo) => requestAnimationFrame(listo));
  arrastre('dragover', host.querySelector('[data-chosen]'), { y: 500 });
  assert.equal(arrastre('dragover', host.querySelector(conMarca('regla')), { y: 5 }).defaultPrevented, false);
  arrastre('dragend', ficha(host, 'age'));
  assert.deepEqual([host.querySelectorAll(conMarca('puesto-al-soltar')).length, marcados(host, '[data-col]', 'over'), marcados(host, '[data-chip]', 'dragging'), enLaRegla(host)], [0, [], [], ['1Mes en curso', '2Priorizadas']]);
  assert.equal(arrastre('dragover', host.querySelector('[data-chosen]'), { y: 5 }).defaultPrevented, false);
  assert.equal(arrastre('dragstart', host.querySelector('[data-name]')).defaultPrevented, false);
  assert.equal(arrastre('dragover', host.querySelector('[data-chosen]'), { y: 5 }).defaultPrevented, false);
});

test('escribir el nombre enciende descartar y guardar; en una nueva, sale en la lista mientras se escribe', async (t) => {
  const { host } = await montar(t);
  nombre(host, 'Básica 😀');
  assert.deepEqual(apagados(host), [false, false]);
  nombre(host, 'Regla básica');
  assert.deepEqual(apagados(host), [true, true]);
  await pulsar(host.querySelector('[data-new]'));
  assert.deepEqual([host.querySelector('[data-name]').value, apagados(host)], ['', [true, false]]);
  nombre(host, '  <i>Mía</i> ');
  assert.deepEqual([reglas(host).at(-1), apagados(host)], ['<i>Mía</i>sin guardar', [false, false]]);
});

test('crear una regla: manda el nombre como se escribió y los criterios, avisa, pone al día el Backlog y la deja elegida', async (t) => {
  let creada = false;
  const { host, llamadas, avisos, cambios } = await montar(t, {
    'GET /api/backlog/rules': () => ({ status: 200, body: creada ? { criteria: CATALOGO, rules: [BASICA, URGENCIAS, { id: 'n1', label: 'Mía 😀', criteria: ['prio'], builtin: false }] } : DE_LA_BASE }),
    'POST /api/backlog/rules': () => { creada = true; return { status: 200, body: { id: 'n1' } }; },
  });
  await pulsar(host.querySelector('[data-new]'));
  nombre(host, ' Mía 😀 ');
  await pulsar(ficha(host, 'prio'));
  await pulsar(host.querySelector('[data-save]'));
  assert.deepEqual(llamadasA(llamadas, 'POST /api/backlog/rules'), [{ name: ' Mía 😀 ', criteria: ['prio'] }]);
  assert.deepEqual([avisos, cambios.length, elegida(host).dataset.rule, host.querySelector('[data-name]').value, host.querySelector('[data-delete]') !== null], [['Regla creada'], 1, 'n1', 'Mía 😀', true]);
});

test('mientras guarda, «Guardando…» y apagado; pulsar varias veces guarda una sola', async (t) => {
  let soltar;
  const { host, llamadas } = await montar(t, { 'PUT /api/backlog/rules/u1': () => new Promise((listo) => { soltar = () => listo({ status: 200, body: { id: 'u1' } }); }) });
  await pulsar(host.querySelector('[data-rule="u1"]'));
  await pulsar(ficha(host, 'prio'));
  const guardar = host.querySelector('[data-save]');
  guardar.click();
  guardar.click();
  await asentar();
  assert.deepEqual([host.querySelector('[data-save]').textContent, host.querySelector('[data-save]').disabled], ['Guardando…', true]);
  host.querySelector('[data-save]').click();
  soltar();
  await asentar();
  assert.equal(llamadasA(llamadas, 'PUT /api/backlog/rules/u1').length, 1);
});

test('guardar los cambios de una regla del equipo los manda a la suya y avisa «Regla guardada»', async (t) => {
  const { host, llamadas, avisos, cambios } = await montar(t, { 'PUT /api/backlog/rules/u1': () => ({ status: 200, body: { id: 'u1' } }) });
  await pulsar(host.querySelector('[data-rule="u1"] b'));
  nombre(host, 'Urgencias');
  await pulsar(host.querySelector('[data-save]'));
  assert.deepEqual([llamadasA(llamadas, 'PUT /api/backlog/rules/u1'), avisos, cambios.length, elegida(host).dataset.rule], [[{ name: 'Urgencias', criteria: ['age'] }], ['Regla guardada'], 1, 'u1']);
});

test('si el bridge la rechaza, su motivo sale abajo y se queda lo escrito, sin cortarlo', async (t) => {
  const { host, avisos, cambios } = await montar(t, { 'POST /api/backlog/rules': () => ({ status: 400, body: { error: ERROR_DEL_NOMBRE } }) });
  await pulsar(host.querySelector('[data-new]'));
  nombre(host, NOMBRE_LARGO);
  await pulsar(host.querySelector('[data-save]'));
  assert.deepEqual([motivo(host), host.querySelector('[data-name]').value, host.querySelector('[data-save]').disabled, avisos, cambios], [ERROR_DEL_NOMBRE, NOMBRE_LARGO, false, [], []]);
});

test('una nueva vacía se puede mandar: el bridge dice qué falta', async (t) => {
  const { host, llamadas } = await montar(t, { 'POST /api/backlog/rules': () => ({ status: 400, body: { error: 'Ponle un nombre a la regla.' } }) });
  await pulsar(host.querySelector('[data-new]'));
  await pulsar(host.querySelector('[data-save]'));
  assert.deepEqual([llamadasA(llamadas, 'POST /api/backlog/rules'), motivo(host)], [[{ name: '', criteria: [] }], 'Ponle un nombre a la regla.']);
});

test('descartar vuelve a lo guardado', async (t) => {
  const { host } = await montar(t);
  nombre(host, 'Otra');
  await pulsar(ficha(host, 'age'));
  await pulsar(host.querySelector('[data-discard]'));
  assert.deepEqual([host.querySelector('[data-name]').value, enLaRegla(host), apagados(host)], ['Regla básica', ['1Mes en curso', '2Priorizadas'], [true, true]]);
});

test('cambiar de regla con cambios pregunta: cancelar se queda con ellos y descartar cambia; la misma regla, sin preguntar', async (t) => {
  const { host } = await montar(t);
  nombre(host, 'Otra');
  await pulsar(host.querySelector('[data-rule="b1"]'));
  assert.equal(enDialogo('dialogo').hidden, true);
  await pulsar(host.querySelector('[data-rule="u1"]'));
  assert.deepEqual([enDialogo('titulo-del-dialogo').textContent, enDialogo('cuerpo-del-dialogo').innerHTML, enDialogo('aceptar').textContent], ['Cambios sin guardar', '<p class="dlg-lead">Si cambias de regla se pierden los cambios de esta.</p>', 'Descartar cambios']);
  await pulsar(enDialogo('cancelar'));
  assert.deepEqual([elegida(host).dataset.rule, host.querySelector('[data-name]').value], ['b1', 'Otra']);
  await pulsar(host.querySelector('[data-new]'));
  await new Promise((listo) => setTimeout(listo, 600));
  await pulsar(enDialogo('aceptar'));
  assert.deepEqual([[elegida(host).textContent], host.querySelector('[data-name]').value], [['Nueva reglasin guardar'], '']);
  await pulsar(host.querySelector('[data-rule="u1"]'));
  assert.deepEqual([elegida(host).dataset.rule, host.querySelector('[data-name]').value], ['u1', 'Urgencias <b>']);
});

test('borrar pregunta con su nombre; cancelar no borra', async (t) => {
  const { host, llamadas } = await montar(t);
  await pulsar(host.querySelector('[data-rule="u1"]'));
  await pulsar(host.querySelector('[data-delete]'));
  assert.deepEqual([enDialogo('titulo-del-dialogo').textContent, enDialogo('cuerpo-del-dialogo').innerHTML, enDialogo('aceptar').textContent], ['¿Borrar la regla «Urgencias <b>»?', '<p class="dlg-lead">Quien la tenga pasará a la regla básica.</p>', 'Borrar']);
  await pulsar(enDialogo('cancelar'));
  assert.deepEqual([llamadas.length, elegida(host).dataset.rule], [1, 'u1']);
});

test('borrar, confirmado, la borra una sola vez aunque se pulse varias, avisa, pone al día el Backlog y elige la primera', async (t) => {
  let borrada = false;
  const { host, llamadas, avisos, cambios } = await montar(t, {
    'GET /api/backlog/rules': () => ({ status: 200, body: borrada ? { criteria: CATALOGO, rules: [BASICA] } : DE_LA_BASE }),
    'DELETE /api/backlog/rules/u1': () => { borrada = true; return { status: 200, body: { ok: true } }; },
  });
  await pulsar(host.querySelector('[data-rule="u1"]'));
  host.querySelector('[data-delete]').click();
  host.querySelector('[data-delete]').click();
  await asentar();
  await pulsar(enDialogo('aceptar'));
  assert.deepEqual([llamadasA(llamadas, 'DELETE /api/backlog/rules/u1').length, avisos, cambios.length, reglas(host), elegida(host).dataset.rule, enDialogo('dialogo').hidden], [1, ['Regla borrada'], 1, ['Regla básica2 criterios · de serie'], 'b1', true]);
});

test('si no se puede borrar, dice el motivo y la deja', async (t) => {
  const { host, avisos } = await montar(t, { 'DELETE /api/backlog/rules/u1': () => ({ status: 403, body: { error: 'Sin permiso.' } }) });
  await pulsar(host.querySelector('[data-rule="u1"]'));
  await pulsar(host.querySelector('[data-delete]'));
  await pulsar(enDialogo('aceptar'));
  assert.deepEqual([motivo(host), elegida(host).dataset.rule, avisos], ['Sin permiso.', 'u1', []]);
});

test('al volver a entrar: las reglas al día y la elegida si sigue; si ya no está, la primera', async (t) => {
  let enLaBase = [BASICA, URGENCIAS];
  const { host, vista } = await montar(t, { 'GET /api/backlog/rules': () => ({ status: 200, body: { criteria: CATALOGO, rules: enLaBase } }) });
  await pulsar(host.querySelector('[data-rule="u1"]'));
  enLaBase = [BASICA, { ...URGENCIAS, label: 'Urgentes' }];
  await vista.mostrar();
  assert.deepEqual([elegida(host).dataset.rule, host.querySelector('[data-name]').value], ['u1', 'Urgentes']);
  enLaBase = [BASICA];
  await vista.mostrar();
  assert.equal(elegida(host).dataset.rule, 'b1');
});

test('con cambios sin guardar, al volver a entrar se conservan, también en una nueva; si su regla ya no está, se pierden', async (t) => {
  let enLaBase = [BASICA, URGENCIAS];
  const { host, vista } = await montar(t, { 'GET /api/backlog/rules': () => ({ status: 200, body: { criteria: CATALOGO, rules: enLaBase } }) });
  await pulsar(host.querySelector('[data-rule="u1"]'));
  nombre(host, 'Urgencias de tienda');
  enLaBase = [BASICA, URGENCIAS, { id: 'z', label: 'Z', criteria: [], builtin: false }];
  await vista.mostrar();
  assert.deepEqual([elegida(host).dataset.rule, host.querySelector('[data-name]').value, reglas(host).length, motivo(host)], ['u1', 'Urgencias de tienda', 3, '']);
  await pulsar(host.querySelector('[data-discard]'));
  await pulsar(host.querySelector('[data-new]'));
  nombre(host, 'Nueva mía');
  await vista.mostrar();
  assert.deepEqual([[elegida(host).textContent], host.querySelector('[data-name]').value], [['Nueva míasin guardar'], 'Nueva mía']);
  await pulsar(host.querySelector('[data-new]'));
  await new Promise((listo) => setTimeout(listo, 600));
  await pulsar(enDialogo('aceptar'));
  await pulsar(host.querySelector('[data-rule="u1"]'));
  nombre(host, 'Cambio');
  enLaBase = [BASICA];
  await vista.mostrar();
  assert.deepEqual([elegida(host).dataset.rule, host.querySelector('[data-name]').value], ['b1', 'Regla básica']);
});
