import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pieza as enDialogo } from '../../../ui/pruebas/ayudantes-dialogo.js';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { RESUELTA, RESUELTA_EN_SIA } from '../constantes.js';
import { error, generado, llamadasA, montar, pulsar, textoDe } from './ayudantes.js';
import { COMPLETO, GUARDADO, INICIO, CON_RESOLUCION } from './constantes.js';

test('generar: se va el panel, la IA pasa sus fases y queda el borrador para revisar, con los avisos y «Resolver incidencia»', async (t) => {
  const { f } = await montar(t, { inicio: { ...INICIO, check: CON_RESOLUCION, draft: { ...GUARDADO, ...COMPLETO, images: [], step: 4 } } });
  await pulsar(f().querySelector('[data-step-next]'));
  t.mock.timers.enable({ apis: ['setTimeout'] });
  await pulsar(f().querySelector('[data-generate]'));
  assert.deepEqual([f().querySelector('[data-generate]').hidden, f().querySelector('[data-gen]').classList.contains('leaving')], [true, true]);
  t.mock.timers.tick(300);
  await asentar();
  assert.deepEqual([f().querySelector('[data-gen]').hidden, f().querySelector('[data-loader]').hidden, [...f().querySelectorAll('[data-phases] li')].map((fase) => fase.dataset.phase)], [true, false, ['read', 'improve', 'draft']]);
  for (let fase = 0; fase < 4; fase += 1) {
    t.mock.timers.tick(1000);
    await asentar();
  }
  t.mock.timers.tick(300);
  await asentar();
  assert.deepEqual([f().querySelector('[data-review]').hidden, f().querySelector('[data-warn]').hidden, f().querySelector('[data-confirm-send]').hidden, f().querySelector('.rv-steps').hidden, textoDe(f().querySelector('[data-gen-cap]')), f().querySelector('[data-gen-cap]').className, document.activeElement], [false, false, false, true, 'Borrador del informeRevísalo antes de resolver', 'rv-cap rv-cap-center rv-cap-final', f().querySelector('[data-confirm-send]')]);
  assert.match(f().querySelector('[data-rep-text]').textContent, /Hello,[^]*What happenedw{250}[^]*Support team/);
});

test('retocar el borrador enseña «Volver al texto de la IA», que lo deja como estaba', async (t) => {
  const { f } = await generado(t);
  const texto = f().querySelector('[data-rep-text]');
  texto.innerHTML = '<p>Mío</p>';
  texto.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.deepEqual([f().querySelector('[data-rep-hint]').hidden, f().querySelector('[data-rep-restore]').hidden], [true, false]);
  await pulsar(f().querySelector('[data-rep-restore]'));
  assert.deepEqual([f().querySelector('[data-rep-hint]').hidden, f().querySelector('[data-rep-restore]').hidden, texto.textContent.includes('Mío')], [false, true, false]);
});

test('salir del informe mientras se genera lo para; al volver, el panel de preparar otra vez', async (t) => {
  const { f } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, ...COMPLETO, images: [], step: 4 } } });
  await pulsar(f().querySelector('[data-step-next]'));
  t.mock.timers.enable({ apis: ['setTimeout'] });
  await pulsar(f().querySelector('[data-generate]'));
  await pulsar(f().querySelector('[data-step-mark="4"]'));
  assert.equal(f().querySelector('[data-gen]').classList.contains('leaving'), false);
  t.mock.timers.tick(5000);
  await asentar();
  await pulsar(f().querySelector('[data-step-mark="5"]'));
  assert.deepEqual([f().querySelector('[data-gen]').hidden, f().querySelector('[data-generate]').hidden, f().querySelector('[data-review]').hidden], [false, false, true]);
});

test('resolver: manda lo escrito con el mensaje al centro del informe, pasa las fases de cierre y, al acabar, la ventana se va, la mesa se pone al día y después avisa de que está resuelta en Remedy', async (t) => {
  const { f, llamadas, resueltas, raiz, avisos } = await generado(t, { 'POST /api/issues/INC1/resolve': () => ({ status: 200, body: { ok: true, sent: true, note: true, resolved: true } }) });
  await pulsar(f().querySelector('[data-confirm-send]'));
  await pulsar(f().querySelector('[data-confirm-send]'));
  assert.deepEqual(llamadasA(llamadas, 'POST /api/issues/INC1/resolve').map(({ category, note, step, message }) => [category, note.length, step, message.split('\n')[0], message.includes('Thank you and best regards,')]), [[undefined, 400, '5', 'Hello,', true]]);
  assert.equal(f().querySelector('[data-confirm-send]').hidden, true);
  t.mock.timers.tick(300);
  await asentar();
  for (let fase = 0; fase < 3; fase += 1) {
    t.mock.timers.tick(1000);
    await asentar();
  }
  assert.deepEqual([raiz.querySelector('.iss-modal').classList.contains('closing'), resueltas], [true, []]);
  t.mock.timers.tick(400);
  await asentar();
  assert.deepEqual([resueltas, avisos.slice(resueltas[0])], [[avisos.length - 1], [RESUELTA]]);
});

test('si el bridge no la da por resuelta, vuelve el borrador con su motivo y sus avisos, y se puede reintentar', async (t) => {
  const { f, resueltas } = await generado(t, { 'POST /api/issues/INC1/resolve': () => ({ status: 409, body: { error: 'Remedy no la ha resuelto: Remedy: falta un campo' } }) }, CON_RESOLUCION);
  await pulsar(f().querySelector('[data-confirm-send]'));
  assert.equal(f().querySelector('[data-warn]').classList.contains('leaving'), true);
  t.mock.timers.tick(300);
  await asentar();
  assert.deepEqual([error(f()), f().querySelector('[data-review]').hidden, f().querySelector('[data-warn]').hidden, f().querySelector('[data-loader]').hidden, f().querySelector('[data-confirm-send]').disabled, resueltas], ['Remedy no la ha resuelto: Remedy: falta un campo', false, false, true, false, []]);
});

test('Intro en otro formulario de la mesa no es cosa de Resolver', async (t) => {
  const { raiz } = await montar(t);
  raiz.insertAdjacentHTML('beforeend', '<form data-act-form="otra"></form>');
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  raiz.querySelector('[data-act-form="otra"]').dispatchEvent(evento);
  assert.equal(evento.defaultPrevented, false);
});

test('si la ventana se cierra mientras se resuelve, no se toca nada más', async (t) => {
  let soltar;
  const { f, resolver, raiz, resueltas } = await generado(t, { 'POST /api/issues/INC1/resolve': () => new Promise((listo) => { soltar = listo; }) });
  const formulario = f();
  await pulsar(formulario.querySelector('[data-confirm-send]'));
  t.mock.timers.tick(300);
  await asentar();
  for (let fase = 0; fase < 3; fase += 1) {
    t.mock.timers.tick(1000);
    await asentar();
  }
  resolver.cerrar();
  raiz.querySelector('.iss-modal').remove();
  soltar({ status: 409, body: { error: 'Ya está resuelta.' } });
  await asentar();
  assert.deepEqual([error(formulario), resueltas], [null, []]);
});

test('si la ventana se cierra con la issue ya resuelta en el bridge, no se pone al día la mesa', async (t) => {
  let soltar;
  const { f, resolver, raiz, resueltas } = await generado(t, { 'POST /api/issues/INC1/resolve': () => new Promise((listo) => { soltar = listo; }) });
  await pulsar(f().querySelector('[data-confirm-send]'));
  t.mock.timers.tick(300);
  await asentar();
  for (let fase = 0; fase < 3; fase += 1) {
    t.mock.timers.tick(1000);
    await asentar();
  }
  resolver.cerrar();
  raiz.querySelector('.iss-modal').remove();
  soltar({ status: 200, body: { ok: true, sent: false } });
  await asentar();
  t.mock.timers.tick(1000);
  await asentar();
  assert.deepEqual(resueltas, []);
});

test('con el borrador del informe vacío o solo con espacios no se resuelve: dice qué falta; al escribir se quita el aviso', async (t) => {
  const { f, llamadas } = await generado(t, { 'POST /api/issues/INC1/resolve': () => ({ status: 200, body: { ok: true, sent: false } }) });
  const texto = f().querySelector('[data-rep-text]');
  texto.innerHTML = '  \n ';
  texto.dispatchEvent(new window.Event('input', { bubbles: true }));
  await pulsar(f().querySelector('[data-confirm-send]'));
  assert.deepEqual([error(f()), document.activeElement, llamadasA(llamadas, 'POST /api/issues/INC1/resolve'), f().querySelector('[data-confirm-send]').disabled], ['Falta el mensaje al centro: escríbelo o vuelve al texto de la IA.', texto, [], false]);
  texto.innerHTML = '<p>Hola</p>';
  texto.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.equal(error(f()), null);
  await pulsar(f().querySelector('[data-confirm-send]'));
  assert.equal(llamadasA(llamadas, 'POST /api/issues/INC1/resolve').length, 1);
});

test('Intro en el informe antes de generar no resuelve nada', async (t) => {
  const { f, llamadas } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, ...COMPLETO, images: [], step: 4 } } });
  await pulsar(f().querySelector('[data-step-next]'));
  f().dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  await asentar();
  assert.deepEqual(llamadasA(llamadas, 'POST /api/issues/INC1/resolve'), []);
});

test('descargar el PDF abre el informe en una ventana de impresión; si el navegador la bloquea, lo avisa', async (t) => {
  const { f, avisos, ventana } = await generado(t);
  const abiertas = [];
  const impresas = [];
  t.mock.method(ventana, 'open', () => {
    const otra = { document: { documentElement: {} }, focus: () => abiertas.push('foco'), print: () => impresas.push(true) };
    abiertas.push(otra);
    return otra;
  });
  await pulsar(f().querySelector('[data-pdf]'));
  assert.match(abiertas[0].document.documentElement.innerHTML, /^<head><meta charset="utf-8"><title>Informe INC1<\/title>[\s\S]*<h1>Informe INC1<\/h1><section class="rv-rep rv-rep-mail">/);
  assert.equal(abiertas[1], 'foco');
  t.mock.timers.tick(300);
  assert.deepEqual(impresas, [true]);
  ventana.open.mock.mockImplementation(() => null);
  await pulsar(f().querySelector('[data-pdf]'));
  assert.deepEqual(avisos, ['El navegador ha bloqueado la ventana del PDF.']);
});

// resolver con el grupo de un escalado ya resuelto: las fases de cierre hasta que la ventana se va
const resueltaConGrupo = async (t) => {
  const grupo = { key: 'ERA-1', issues: [{ id: 'INC2', text: 'Otra' }, { id: 'INC3', text: 'Y otra' }] };
  const m = await generado(t, { 'POST /api/issues/INC1/resolve': () => ({ status: 200, body: { ok: true, sent: true, note: true, resolved: true, group: grupo } }) });
  await pulsar(m.f().querySelector('[data-confirm-send]'));
  t.mock.timers.tick(300);
  await asentar();
  for (let fase = 0; fase < 3; fase += 1) {
    t.mock.timers.tick(1000);
    await asentar();
  }
  t.mock.timers.tick(400);
  await asentar();
  return m;
};

test('resuelta la de un escalado ya resuelto del que dependen más: avisa y pregunta si seguir con el grupo; sí lleva a la siguiente', async (t) => {
  const { avisos, resueltas, seguidas } = await resueltaConGrupo(t);
  assert.deepEqual([avisos.at(-1), enDialogo('dialogo').hidden, enDialogo('titulo-del-dialogo').textContent, resueltas, seguidas], [RESUELTA, false, '¿Seguir resolviendo el grupo?', [], []]);
  assert.match(enDialogo('cuerpo-del-dialogo').innerHTML, /Hay 2 incidencias más/);
  await pulsar(enDialogo('aceptar'));
  assert.deepEqual([seguidas, resueltas], [['INC2'], []]);
});

test('resuelta la de un escalado con grupo: «No, volver a la mesa» vuelve a la mesa, como siempre', async (t) => {
  const { resueltas, seguidas } = await resueltaConGrupo(t);
  await pulsar(enDialogo('cancelar'));
  assert.deepEqual([seguidas, resueltas.length], [[], 1]);
});
