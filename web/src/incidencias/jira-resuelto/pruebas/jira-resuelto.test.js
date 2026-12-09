import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { DEL_JIRA, enviar, error, escribir, montar } from './ayudantes.js';
import { SU_JIRA } from './constantes.js';

const ok = (cuerpo) => () => ({ status: 200, body: cuerpo });
const DIAGNOSTICAR = 'POST /api/issues/INC1/diagnose';
const REABRIR = 'POST /api/issues/INC1/reopen';
const caja = (f) => f.querySelector(conMarca('lo-que-se-escribe'));

test('establecer el diagnóstico: su Jira arriba y el diagnóstico propuesto (con su comentario de cierre), con el foco en él', async (t) => {
  const { raiz, f } = await montar(t, 'diagnose', { [DEL_JIRA]: ok(SU_JIRA) });
  assert.ok(f().querySelector(conMarca('su-jira')));
  assert.deepEqual([caja(f()).value, document.activeElement === caja(f())], ['Diagnóstico del escalado de ERA-1: Corregido en la 3.2', true]);
  assert.equal(raiz.querySelectorAll(conMarca('ventana-del-jira-resuelto')).length, 1);
});

test('sin poder leer su Jira, el porqué, y el diagnóstico vacío; reabrir no propone nada', async (t) => {
  const { f } = await montar(t, 'diagnose', { [DEL_JIRA]: () => ({ status: 503, body: { error: 'No se llega a Jira' } }) });
  assert.deepEqual([f().querySelector(conMarca('sin-jira')).textContent, caja(f()).value], ['No se llega a Jira', '']);
  const reabrir = await montar(t, 'reopen', { [DEL_JIRA]: ok(SU_JIRA) });
  assert.deepEqual([reabrir.f().querySelector(conMarca('su-jira')) !== null, caja(reabrir.f()).value], [true, '']);
});

test('lo escrito antes de que llegue su Jira no se pisa; lo que llega con la ventana cerrada no se pinta', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = await montar(t, 'diagnose', { [DEL_JIRA]: () => pendiente.then(() => ({ status: 200, body: SU_JIRA })) });
  escribir(m.f(), 'Ya lo sé');
  soltar();
  await asentar();
  assert.equal(caja(m.f()).value, 'Ya lo sé');
  let soltarOtra;
  const otra = new Promise((listo) => { soltarOtra = listo; });
  const cerrada = await montar(t, 'diagnose', { [DEL_JIRA]: () => otra.then(() => ({ status: 200, body: SU_JIRA })) });
  cerrada.cerrarLaVentana();
  soltarOtra();
  await asentar();
  assert.equal(cerrada.f(), null);
});

test('guardar el diagnóstico: sin texto dice que falta; con él, al bridge sin espacios, cierra, reabre la issue y avisa', async (t) => {
  const { f, llamadas, sucesos } = await montar(t, 'diagnose', { [DEL_JIRA]: ok(SU_JIRA), [DIAGNOSTICAR]: ok({ ok: true, started: true }) });
  escribir(f(), ' ');
  const evento = await enviar(f());
  assert.deepEqual([evento.defaultPrevented, error(f())], [true, 'Falta: el diagnóstico.']);
  escribir(f(), ' La red ');
  assert.equal(error(f()), null, 'escribir lo esconde');
  await enviar(f());
  assert.deepEqual(llamadas.at(-1).cuerpo, { text: 'La red' });
  assert.deepEqual(sucesos, [['cerrada'], ['hecho', 'INC1'], ['aviso', 'Diagnóstico anotado; vuelve a En curso.']]);
});

test('reabrir: sin motivo dice que falta; con él, al bridge; si no lo deja, su motivo y se puede volver a intentar', async (t) => {
  const { f, llamadas, sucesos } = await montar(t, 'reopen', { [DEL_JIRA]: ok(SU_JIRA), [REABRIR]: () => ({ status: 409, body: { error: 'ERA-1 no está resuelto' } }) });
  await enviar(f());
  assert.equal(error(f()), 'Falta: por qué no convence la solución.');
  escribir(f(), 'Sigue sin imprimir');
  await enviar(f());
  assert.deepEqual([llamadas.at(-1).cuerpo, error(f()), f().querySelector(conMarca('hacerlo')).disabled, sucesos], [{ reason: 'Sigue sin imprimir' }, 'ERA-1 no está resuelto', false, []]);
});

test('si la ventana se cierra mientras se guarda, se termina igual; si el bridge no lo deja, el motivo sale en el aviso', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = await montar(t, 'reopen', { [DEL_JIRA]: ok(SU_JIRA), [REABRIR]: () => pendiente.then(() => ({ status: 200, body: { ok: true, key: 'ERA-1', jira: 'reopened', status: 'Abierto' } })) });
  escribir(m.f(), 'No va');
  const f = m.f();
  f.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  m.cerrarLaVentana();
  soltar();
  await asentar();
  assert.deepEqual(m.sucesos, [['cerrada'], ['hecho', 'INC1'], ['aviso', 'ERA-1 reabierto (pasa a Abierto) y anotado en Remedy.']]);
  let soltarFallo;
  const fallo = new Promise((listo) => { soltarFallo = listo; });
  const n = await montar(t, 'reopen', { [DEL_JIRA]: ok(SU_JIRA), [REABRIR]: () => fallo.then(() => ({ status: 403, body: { error: 'No puedes.' } })) });
  escribir(n.f(), 'No va');
  n.f().dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  n.cerrarLaVentana();
  soltarFallo();
  await asentar();
  assert.deepEqual(n.sucesos, [['cerrada'], ['aviso', 'No se ha hecho: No puedes.']]);
});

test('lo que se escribe o se envía fuera de la ventana no la toca; cerrar dos veces no falla', async (t) => {
  const { raiz, f, sucesos, jiraResuelto } = await montar(t, 'reopen', { [DEL_JIRA]: ok(SU_JIRA) });
  await enviar(f());
  raiz.querySelector(conMarca('campo-ajeno')).dispatchEvent(new window.Event('input', { bubbles: true }));
  const evento = await enviar(raiz.querySelector('[data-act-form="otra"]'));
  assert.deepEqual([error(f()), evento.defaultPrevented, sucesos], ['Falta: por qué no convence la solución.', false, []]);
  jiraResuelto.cerrar();
  jiraResuelto.cerrar();
});
