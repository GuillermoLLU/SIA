import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { CAMPOS, LOS_DEL_GRUPO, PAUSA_MS, SIN_ANTECEDENTES, SIN_RECURRENCIA } from '../constantes.js';
import { cambiarCampo, enMarca, enviar, errorDe, ids, ko, marcar, montar, ok, pulsar } from './ayudantes.js';
import { ANTECEDENTES, DETALLE, ISSUE, PLAN_NUEVO, PLAN_UNIRSE, RECURRENCIA } from './constantes.js';

const R = '/api/issues/INC5/recurrence';
const A = '/api/issues/INC5/background';
const abrir = async (raiz) => pulsar(enMarca(raiz, 'abrir'));

test('«Buscar relaciones» abre la ventana del paso con lo del método; cerrarla la quita', async (t) => {
  const m = montar(t, { [`GET ${R}`]: ok(RECURRENCIA) });
  await abrir(m.raiz);
  assert.deepEqual([m.pedidas(), ids(m.raiz, 'candidata'), m.ventana().querySelector('[value="INC2"]').disabled, enMarca(m.raiz, 'relacionar').disabled, errorDe(m.raiz)], [[`GET ${R}`], ['INC1', 'INC2', 'INC3'], true, true, null]);
  m.buscador.cerrar();
  m.buscador.cerrar();
  assert.equal(m.ventana(), null);
});

test('si no se puede buscar, avisa y no abre; una respuesta de otra issue no se pinta', async (t) => {
  const m = montar(t, { [`GET ${R}`]: ko('Sin Remedy') });
  await abrir(m.raiz);
  assert.deepEqual([m.ventana(), m.sucesos], [null, [['fallo', 'Sin Remedy']]]);
  let soltar;
  const m2 = montar(t, { [`GET ${R}`]: () => new Promise((listo) => { soltar = () => listo({ status: 200, body: RECURRENCIA }); }) });
  const abriendo = abrir(m2.raiz);
  m2.abierta.issue = { ...ISSUE };
  soltar();
  await abriendo;
  await asentar();
  assert.equal(m2.ventana(), null);
});

test('los filtros vuelven a buscar con todos, y «Volver a los del método»', async (t) => {
  let veces = 0;
  const m = montar(t, { [`GET ${R}`]: () => { veces += 1; return { status: 200, body: veces > 1 ? { ...RECURRENCIA, filters: { center: '100999', module: '', q: '' } } : RECURRENCIA }; } });
  await abrir(m.raiz);
  await cambiarCampo(m.raiz, CAMPOS.centro, '100999');
  await cambiarCampo(m.raiz, CAMPOS.modulo, 'PACKING');
  await cambiarCampo(m.raiz, 'otro', 'nada');
  assert.equal(m.pedidas().length, 3, 'un campo que no es suyo no busca');
  await pulsar(enMarca(m.raiz, 'los-del-metodo'));
  assert.equal(m.pedidas().length, 4);
});

test('si una búsqueda falla, lo dice en la ventana', async (t) => {
  let falla = false;
  const m = montar(t, { [`GET ${R}`]: () => (falla ? { status: 503, body: { error: 'No responde' } } : { status: 200, body: RECURRENCIA }) });
  await abrir(m.raiz);
  falla = true;
  await cambiarCampo(m.raiz, CAMPOS.modulo, 'PACKING');
  assert.equal(errorDe(m.raiz), 'No responde');
});

test('las palabras clave buscan tras una pausa, sin perder lo escrito ni el foco; Intro busca ya', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const m = montar(t, { [`GET ${R}`]: ok(RECURRENCIA) });
  await abrir(m.raiz);
  const palabras = () => m.raiz.querySelector(`[name="${CAMPOS.palabras}"]`);
  palabras().focus();
  await cambiarCampo(m.raiz, CAMPOS.palabras, ' impresora ');
  assert.equal(m.pedidas().length, 1);
  t.mock.timers.tick(PAUSA_MS);
  await asentar();
  assert.deepEqual([m.pedidas().length, palabras().value, document.activeElement === palabras()], [2, ' impresora ', true]);
  await enviar(m.raiz);
  assert.equal(m.pedidas().length, 3, 'Intro en las palabras busca, no relaciona');
});

test('Intro en las palabras sin escribir nada busca con las de antes', async (t) => {
  const m = montar(t, { [`GET ${R}`]: ok(RECURRENCIA) });
  await abrir(m.raiz);
  m.raiz.querySelector(`[name="${CAMPOS.palabras}"]`).focus();
  await enviar(m.raiz);
  assert.equal(m.pedidas().length, 2);
});

test('elegir, el plan de un grupo nuevo, otra padre, volver al listado y confirmar: relaciona y abre los antecedentes', async (t) => {
  const m = montar(t, {
    [`GET ${R}`]: ok(RECURRENCIA), [`POST ${R}/plan`]: ok(PLAN_NUEVO), [`POST ${R}`]: ok({ ok: true, kind: 'new', parent: 'INC1', next: 'search' }), [`GET ${A}`]: ok(ANTECEDENTES),
  });
  await abrir(m.raiz);
  await enviar(m.raiz);
  assert.equal(m.pedidas().length, 1, 'sin elegir, no hay plan');
  await marcar(m.raiz, CAMPOS.elegida, 'INC1');
  await marcar(m.raiz, CAMPOS.elegida, 'INC3');
  await marcar(m.raiz, CAMPOS.elegida, 'INC3', false);
  await enviar(m.raiz);
  assert.deepEqual(m.pedidas()[1], [`POST ${R}/plan`, { to: ['INC1'], parent: '' }]);
  assert.ok(enMarca(m.raiz, 'confirmacion'));
  await marcar(m.raiz, CAMPOS.padre, 'INC5');
  assert.deepEqual(m.pedidas()[2], [`POST ${R}/plan`, { to: ['INC1'], parent: 'INC5' }]);
  await pulsar(m.raiz.querySelector('[data-rel-confirm-back]'));
  assert.equal(enMarca(m.raiz, 'confirmacion'), null);
  await enviar(m.raiz);
  await pulsar(enMarca(m.raiz, 'confirmar'));
  assert.deepEqual(m.pedidas()[4], [`POST ${R}`, { to: ['INC1'], parent: 'INC1' }]);
  assert.deepEqual(m.sucesos, [['relacionada', 'INC5'], ['aviso', 'Grupo nuevo en Remedy: la padre es INC1.']]);
  assert.deepEqual([m.pedidas().at(-1), m.ventana().querySelector('[data-rel-form]').dataset.step], [`GET ${A}`, 'background']);
});

test('unirse a un grupo: confirmar avisa y, con los antecedentes ya anotados, no abre nada más', async (t) => {
  const m = montar(t, { [`GET ${R}`]: ok(RECURRENCIA), [`POST ${R}/plan`]: ok(PLAN_UNIRSE), [`POST ${R}`]: ok({ ok: true, kind: 'join', parent: 'INC9', next: null }) });
  await abrir(m.raiz);
  await marcar(m.raiz, CAMPOS.elegida, 'INC1');
  await enviar(m.raiz);
  await pulsar(enMarca(m.raiz, 'confirmar'));
  assert.deepEqual([m.pedidas().at(-1), m.sucesos, m.ventana()], [[`POST ${R}`, { to: ['INC1'], parent: '' }], [['relacionada', 'INC5'], ['aviso', 'Unidas en Remedy al grupo de INC9.']], null]);
});

test('si el plan o relacionar fallan, lo dicen y se puede volver a intentar', async (t) => {
  let plan = ko('De grupos distintos');
  const m = montar(t, { [`GET ${R}`]: ok(RECURRENCIA), [`POST ${R}/plan`]: () => plan(), [`POST ${R}`]: ko('Remedy no responde', 503) });
  await abrir(m.raiz);
  await marcar(m.raiz, CAMPOS.elegida, 'INC1');
  await enviar(m.raiz);
  assert.equal(errorDe(m.raiz), 'De grupos distintos');
  plan = ok(PLAN_NUEVO);
  await enviar(m.raiz);
  await pulsar(enMarca(m.raiz, 'confirmar'));
  assert.match(enMarca(m.raiz, 'confirmacion').textContent, /Remedy no responde/);
  assert.equal(enMarca(m.raiz, 'confirmar').disabled, false);
});

test('mientras relaciona, ni otro plan ni otra vez, ni se vuelve al listado', async (t) => {
  let soltar;
  const m = montar(t, { [`GET ${R}`]: ok(RECURRENCIA), [`POST ${R}/plan`]: ok(PLAN_NUEVO), [`POST ${R}`]: () => new Promise((listo) => { soltar = () => listo({ status: 200, body: { kind: 'new', parent: 'INC1', warning: 'Nota solo en SIA' } }); }) });
  await abrir(m.raiz);
  await marcar(m.raiz, CAMPOS.elegida, 'INC1');
  await enviar(m.raiz);
  const confirmar = enMarca(m.raiz, 'confirmar');
  pulsar(confirmar);
  await asentar();
  await pulsar(enMarca(m.raiz, 'confirmar'));
  await marcar(m.raiz, CAMPOS.padre, 'INC5');
  await pulsar(m.raiz.querySelector('[data-rel-confirm-back]'));
  await enviar(m.raiz);
  assert.deepEqual([m.pedidas().length, Boolean(enMarca(m.raiz, 'confirmacion'))], [3, true]);
  soltar();
  await asentar();
  assert.deepEqual(m.sucesos, [['relacionada', 'INC5'], ['aviso', 'Nota solo en SIA']]);
});

test('«Sin recurrencia» deja su nota y abre los antecedentes; en una ya relacionada no sale', async (t) => {
  const m = montar(t, { [`GET ${R}`]: ok(RECURRENCIA), [`POST ${R}/none`]: ok({ id: 1, next: 'register' }), [`GET ${A}`]: ok(ANTECEDENTES) });
  await abrir(m.raiz);
  assert.equal(enMarca(m.raiz, 'sin-nada').title, 'Sin recurrencia: no hay otras.');
  await pulsar(enMarca(m.raiz, 'sin-nada'));
  assert.deepEqual([m.pedidas()[1], m.sucesos], [[`POST ${R}/none`, {}], [['relacionada', 'INC5'], ['aviso', SIN_RECURRENCIA]]]);
  assert.ok(enMarca(m.raiz, 'los-del-grupo'));
  const relacionada = montar(t, { [`GET ${R}`]: ok({ ...RECURRENCIA, parent: 'INC9' }) });
  await abrir(relacionada.raiz);
  const padre = montar(t, { [`GET ${R}`]: ok({ ...RECURRENCIA, children: ['INC2'] }) });
  await abrir(padre.raiz);
  assert.deepEqual([enMarca(relacionada.raiz, 'sin-nada'), enMarca(padre.raiz, 'sin-nada')], [null, null]);
});

test('si la nota no se deja, lo dice y se puede volver a pulsar', async (t) => {
  const m = montar(t, { [`GET ${R}`]: ok(RECURRENCIA), [`POST ${R}/none`]: ko('Ya está relacionada') });
  await abrir(m.raiz);
  await pulsar(enMarca(m.raiz, 'sin-nada'));
  assert.deepEqual([errorDe(m.raiz), enMarca(m.raiz, 'sin-nada').disabled], ['Ya está relacionada', false]);
});

test('en los antecedentes: el periodo, «Sin antecedentes» con él y registrar los del grupo', async (t) => {
  const m = montar(t, { [`GET ${A}`]: ok(ANTECEDENTES), [`POST ${A}/none`]: ok({ id: 1, warning: 'Solo en SIA' }), [`POST ${A}/register`]: ok({ id: 2 }) });
  enMarca(m.raiz, 'abrir').dataset.step = 'background';
  await abrir(m.raiz);
  await cambiarCampo(m.raiz, CAMPOS.periodo, '30');
  await pulsar(enMarca(m.raiz, 'sin-nada'));
  assert.deepEqual([m.pedidas()[2], m.sucesos], [[`POST ${A}/none`, { days: 90 }], [['relacionada', 'INC5'], ['aviso', 'Solo en SIA']]]);
  await abrir(m.raiz);
  await pulsar(m.raiz.querySelector('[data-rel-register]'));
  assert.deepEqual([m.pedidas().at(-1), m.sucesos.at(-1)], [[`POST ${A}/register`, { days: 90 }], ['aviso', LOS_DEL_GRUPO]]);
  assert.equal(SIN_ANTECEDENTES, 'Nota de antecedentes añadida: sin antecedentes.');
});

test('ver el detalle de una: ocupa la ventana sin marcarla; volver o un fallo', async (t) => {
  let detalle = ok({ issue: DETALLE });
  const m = montar(t, { [`GET ${R}`]: ok(RECURRENCIA), 'GET /api/issues/INC1/detail': () => detalle() });
  await abrir(m.raiz);
  const caja = () => m.raiz.querySelector('[data-rel-detail-box]');
  await pulsar(m.raiz.querySelector('[data-rel-detail="INC1"]'));
  assert.deepEqual([caja().hidden, m.raiz.querySelector('[value="INC1"]').checked], [false, false]);
  await pulsar(m.raiz.querySelector('[data-rel-detail-back]'));
  assert.equal(caja().hidden, true);
  detalle = ko('No está', 404);
  await pulsar(m.raiz.querySelector('[data-rel-detail="INC1"]'));
  assert.deepEqual([caja().hidden, errorDe(m.raiz)], [true, 'No está']);
});

test('sin la ventana abierta, ni los campos ni los clics ni el envío hacen nada', async (t) => {
  const m = montar(t, {});
  await cambiarCampo(m.raiz, 'otro', 'x');
  await cambiarCampo(m.raiz, 'otro', 'x', 'change');
  await pulsar(enMarca(m.raiz, 'campo-ajeno'));
  m.raiz.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  assert.deepEqual(m.pedidas(), []);
});

test('lo que llega con la ventana ya cerrada no se pinta; un clic dentro en otro sitio no hace nada', async (t) => {
  let soltar = null;
  const m = montar(t, { [`GET ${R}`]: () => (soltar ? new Promise((listo) => { soltar = () => listo({ status: 200, body: RECURRENCIA }); }) : { status: 200, body: RECURRENCIA }) });
  await abrir(m.raiz);
  await pulsar(m.ventana().querySelector('h3'));
  assert.equal(m.pedidas().length, 1);
  soltar = () => {};
  const buscando = cambiarCampo(m.raiz, CAMPOS.modulo, 'PACKING');
  m.buscador.cerrar();
  soltar();
  await buscando;
  await asentar();
  assert.equal(m.ventana(), null);
});
