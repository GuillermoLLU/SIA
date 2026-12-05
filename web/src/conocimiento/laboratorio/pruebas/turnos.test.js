import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enSuTurno, siEstaLibre } from '../ayudantes-turnos.js';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { accionRetenida, libre } from './ayudantes-turnos.js';

test('libre, la acción empieza en el momento y al acabar deja el turno libre', async () => {
  const e = libre();
  const accion = accionRetenida();
  const hecha = siEstaLibre(e, accion.hacer);
  assert.equal(accion.veces(), 1);
  accion.acabar();
  await hecha;
  assert.deepEqual(e, libre());
});

test('con otra en marcha, la acción no empieza', async () => {
  const e = libre();
  const primera = accionRetenida();
  const segunda = accionRetenida();
  const hecha = siEstaLibre(e, primera.hacer);
  await siEstaLibre(e, segunda.hacer);
  assert.equal(segunda.veces(), 0);
  primera.acabar();
  await hecha;
});

test('con un gesto a punto de empezar, la acción no empieza', async () => {
  const e = libre();
  const gesto = accionRetenida();
  const tarde = accionRetenida();
  const esperado = enSuTurno(e, gesto.hacer);
  await siEstaLibre(e, tarde.hacer);
  gesto.acabar();
  await esperado;
  assert.deepEqual([tarde.veces(), gesto.veces()], [0, 1]);
});

test('un gesto espera a que acabe la que está en marcha', async () => {
  const e = libre();
  const primera = accionRetenida();
  const gesto = accionRetenida();
  siEstaLibre(e, primera.hacer);
  const esperado = enSuTurno(e, gesto.hacer);
  assert.equal(gesto.veces(), 0);
  primera.acabar();
  gesto.acabar();
  await esperado;
  assert.deepEqual([gesto.veces(), e], [1, libre()]);
});

test('solo espera un gesto a la vez', async () => {
  const e = libre();
  const primera = accionRetenida();
  const gesto = accionRetenida();
  const otro = accionRetenida();
  siEstaLibre(e, primera.hacer);
  const esperado = enSuTurno(e, gesto.hacer);
  await enSuTurno(e, otro.hacer);
  primera.acabar();
  gesto.acabar();
  await esperado;
  assert.equal(otro.veces(), 0);
});

test('mientras un gesto está en marcha, otra acción no empieza', async () => {
  const e = libre();
  const gesto = accionRetenida();
  const tarde = accionRetenida();
  const esperado = enSuTurno(e, gesto.hacer);
  await e.turno;
  await siEstaLibre(e, tarde.hacer);
  gesto.acabar();
  await esperado;
  assert.equal(tarde.veces(), 0);
});

for (const empezar of [siEstaLibre, enSuTurno]) {
  test(`no da por hecha la acción hasta que acaba: ${empezar.name}`, async () => {
    const accion = accionRetenida();
    const pasos = [];
    const hecha = empezar(libre(), accion.hacer).then(() => pasos.push('hecha'));
    await asentar();
    assert.deepEqual(pasos, []);
    accion.acabar();
    await hecha;
    assert.deepEqual(pasos, ['hecha']);
  });
}

test('si la acción falla, el turno queda libre', async () => {
  const e = libre();
  await assert.rejects(siEstaLibre(e, () => Promise.reject(new Error('no deja'))), { message: 'no deja' });
  assert.deepEqual(e, libre());
});
