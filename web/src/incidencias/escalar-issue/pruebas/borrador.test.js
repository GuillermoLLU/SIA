import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AUTOGUARDADO_MS, SE_GUARDA_SOLO } from '../constantes.js';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { avanzar, conBorrador, escribir, llamadasA, montar, pulsar } from './ayudantes.js';
import { AL_GUARDAR, EN_EL_MOTIVO, EN_REQUISITOS } from './constantes-pantalla.js';
import { AT } from './constantes.js';

test('lo escrito se guarda solo un momento después de dejar de teclear, una vez, y el pie dice cuándo', async (t) => {
  const { f, llamadas } = await montar(t);
  assert.equal(f().querySelector('[data-autosave]').textContent, SE_GUARDA_SOLO);
  escribir(f(), 'Se para');
  await avanzar(t, 500);
  escribir(f(), 'Se para la cola');
  await avanzar(t, AUTOGUARDADO_MS - 1);
  assert.deepEqual(llamadasA(llamadas, AL_GUARDAR), []);
  await avanzar(t, 1);
  assert.deepEqual(llamadasA(llamadas, AL_GUARDAR).map(({ reason, step, mode }) => [reason, step, mode]), [['Se para la cola', '1', 'escalate']]);
  assert.match(f().querySelector('[data-autosave]').textContent, /^Borrador guardado 28\/10 \d\d:21$/);
});

test('si no se puede guardar, el pie lo dice con el motivo del bridge', async (t) => {
  const { f } = await conBorrador(t, EN_EL_MOTIVO, { rutas: { [AL_GUARDAR]: () => ({ status: 400, body: { error: 'El motivo pasa de 20.000 caracteres.' } }) } });
  escribir(f(), 'x'.repeat(20_001));
  await avanzar(t, AUTOGUARDADO_MS);
  assert.equal(f().querySelector('[data-autosave]').textContent, 'No se ha podido guardar el borrador: El motivo pasa de 20.000 caracteres.');
});

test('al cerrar, lo pendiente de guardar se guarda ya y una sola vez', async (t) => {
  const { f, llamadas, escalador } = await conBorrador(t, EN_EL_MOTIVO);
  escribir(f(), 'Pendiente');
  escalador.cerrar();
  await asentar();
  assert.deepEqual(llamadasA(llamadas, AL_GUARDAR).map(({ reason }) => reason), ['Pendiente']);
  escalador.cerrar();
  await avanzar(t, AUTOGUARDADO_MS);
  assert.equal(llamadasA(llamadas, AL_GUARDAR).length, 1);
});

test('los guardados van en fila: uno no sale hasta que acaba el anterior, y el pie dice el último', async (t) => {
  const pendientes = [];
  const { f, llamadas } = await conBorrador(t, { ...EN_REQUISITOS, step: '3' }, { rutas: { [AL_GUARDAR]: () => new Promise((listo) => { pendientes.push(listo); }) } });
  await pulsar(f().querySelector('[data-step-next]'));
  await pulsar(f().querySelector('[name="jiraPriority"][value="CRITICAL"]'));
  await avanzar(t, AUTOGUARDADO_MS);
  assert.deepEqual(llamadasA(llamadas, AL_GUARDAR).map(({ step, jiraPriority }) => [step, jiraPriority]), [['4', 'HIGH']]);
  pendientes[0]({ status: 500, body: { error: 'Sin disco' } });
  await asentar();
  assert.deepEqual([llamadasA(llamadas, AL_GUARDAR).map(({ jiraPriority }) => jiraPriority), f().querySelector('[data-autosave]').textContent], [['HIGH', 'CRITICAL'], 'No se ha podido guardar el borrador: Sin disco']);
  pendientes[1]({ status: 200, body: { at: AT } });
  await asentar();
  assert.match(f().querySelector('[data-autosave]').textContent, /^Borrador guardado 28\/10 \d\d:21$/);
});
