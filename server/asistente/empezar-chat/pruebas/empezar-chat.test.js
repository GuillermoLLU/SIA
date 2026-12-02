import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conexionFalsa } from '../../compartido/pruebas/ayudantes-socket.js';
import { conEmpezar } from './ayudantes.js';

for (const [issue, cual] of [['INC1', 'issue'], ['', 'issue'], [7, 'issue'], [null, 'chat'], [undefined, 'chat']]) {
  test(`con la issue ${JSON.stringify(issue)} abre el de ${cual}`, async () => {
    const { pasos, empezar } = conEmpezar();
    const conexion = conexionFalsa();
    await empezar(conexion, { issue, prompt: 'hola' });
    assert.deepEqual([pasos.map(([quien, mensaje]) => [quien, mensaje]), pasos[0][2] === conexion], [[[cual, { issue, prompt: 'hola' }]], true]);
  });
}

test('mientras empieza uno no empieza otro', async () => {
  const { promise, resolve } = Promise.withResolvers();
  const { pasos, empezar } = conEmpezar(() => promise);
  const conexion = conexionFalsa();
  const primero = empezar(conexion, {});
  await empezar(conexion, {});
  assert.deepEqual([pasos.length, conexion.empezando], [1, true]);
  resolve('chat');
  await primero;
  assert.equal(conexion.empezando, false);
});

test('con un chat enganchado no empieza otro', async () => {
  const { pasos, empezar } = conEmpezar();
  await empezar(conexionFalsa({ abierto: {} }), {});
  assert.deepEqual(pasos, []);
});

for (const [abierto, queda] of [['chat', 'suyo'], [null, null], [undefined, null]]) {
  test(`si ${abierto ? 'se abre' : `no se abre (${abierto})`}, ${queda ? 'se queda con él' : 'puede empezar otro'}`, async () => {
    const conexion = conexionFalsa();
    await conEmpezar(() => { conexion.abierto = 'suyo'; return abierto; }).empezar(conexion, {});
    assert.equal(conexion.abierto, queda);
  });
}

test('si falla, lo dice y puede empezar otro', async () => {
  const conexion = conexionFalsa();
  await assert.rejects(conEmpezar(() => Promise.reject(new Error('sin disco'))).empezar(conexion, {}), { message: 'sin disco' });
  assert.equal(conexion.empezando, false);
});
