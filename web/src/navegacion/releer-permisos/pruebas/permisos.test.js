import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avanzar, fallo, vaciar, vigilar } from './ayudantes.js';
import { CON_LAB } from './constantes.js';

test('la base responde: lo que abre, si ha cambiado, y sus permisos', async (t) => {
  const { vigia, pasos } = vigilar(t, [CON_LAB, CON_LAB]);
  const antes = vigia.permisos();
  await vigia.mirar();
  await vigia.mirar({ quiet: true });
  assert.deepEqual([antes, pasos, vigia.permisos()], [null, [['cambia', true, { quiet: false, changed: true }], ['cambia', true, { quiet: true, changed: false }]], { lab: true }]);
});

test('la instancia sin base: fuera lo que depende de ella y sin reintentos', async (t) => {
  const { vigia, pasos, preguntas } = vigilar(t, [fallo({ noDb: true })]);
  await vigia.mirar({ quiet: true });
  await avanzar(t, 60_000);
  assert.deepEqual([pasos, preguntas.length, vigia.permisos()], [[['pierde']], 1, null]);
});

test('un fallo pasajero al entrar esconde; se reintenta cada 15 s hasta cuatro veces, y en los reintentos no esconde nada', async (t) => {
  const { vigia, pasos, preguntas } = vigilar(t, [fallo(), fallo(), fallo(), fallo(), fallo(), CON_LAB]);
  await vigia.mirar();
  await avanzar(t, 14_999);
  const antes = preguntas.length;
  for (let i = 0; i < 5; i += 1) await avanzar(t, 15_000);
  assert.deepEqual([antes, preguntas.length, pasos], [1, 5, [['pierde']]]);
});

test('tras un fallo, si la base vuelve a responder, se cuentan los reintentos desde cero', async (t) => {
  const { vigia, pasos } = vigilar(t, [fallo(), CON_LAB, fallo(), fallo(), fallo(), fallo(), fallo(), CON_LAB]);
  await vigia.mirar();
  await avanzar(t, 15_000);
  await vigia.mirar({ quiet: true });
  for (let i = 0; i < 4; i += 1) await avanzar(t, 15_000);
  assert.deepEqual(pasos.map(([p]) => p), ['pierde', 'cambia']);
});

test('al volver el foco o la vista se revisa, una vez aunque lleguen juntos; con la pantalla bloqueada, no; y cada dos minutos', async (t) => {
  const { pasos, preguntas } = vigilar(t, [CON_LAB, CON_LAB, CON_LAB]);
  window.dispatchEvent(new window.Event('focus'));
  document.dispatchEvent(new window.Event('visibilitychange'));
  await vaciar();
  const juntos = preguntas.length;
  await avanzar(t, 120_000);
  const alRato = preguntas.length;
  document.body.classList.add('locked');
  await avanzar(t, 120_000);
  assert.deepEqual([juntos, alRato, preguntas.length, pasos.map(([, , o]) => o.quiet)], [1, 2, 2, [true, true]]);
});
