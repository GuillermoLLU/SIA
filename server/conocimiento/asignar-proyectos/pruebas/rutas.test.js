import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { QUIEN } from '../../../shared/pruebas/constantes.js';
import { montarAsignacion } from './ayudantes.js';
import { ID, NO_VALIDOS, VALIDOS } from './constantes.js';

for (const proyectos of VALIDOS) {
  test(`asigna los proyectos, pone sus claves al día y avisa del cambio: ${proyectos.length} proyectos`, async (t) => {
    const { url, pasos } = await montarAsignacion(t);
    assert.deepEqual(await pedir(`${url}/people/${ID}/projects`, 'PUT', { projects: proyectos }), { status: 200, body: { ok: true } });
    assert.deepEqual(pasos, [['asignar', QUIEN.accessToken, ID, proyectos], ['claves', QUIEN.accessToken, ID], ['cambio', QUIEN]]);
  });
}

for (const [cuerpo, error] of NO_VALIDOS) {
  test(`lo que no es una lista de proyectos se rechaza sin tocar nada: ${JSON.stringify(cuerpo)?.slice(0, 50)}`, async (t) => {
    const { url, pasos } = await montarAsignacion(t);
    assert.deepEqual(await pedir(`${url}/people/${ID}/projects`, 'PUT', JSON.stringify(cuerpo)), { status: 400, body: { error } });
    assert.deepEqual(pasos, []);
  });
}

for (const id of ['x', '1234', `${ID}x`]) {
  test(`un id que no es de persona da 404 sin leer nada: ${id}`, async (t) => {
    const { url, pasos } = await montarAsignacion(t);
    assert.deepEqual(await pedir(`${url}/people/${id}/projects`, 'PUT', '{roto'), { status: 404, body: { error: 'No existe.' } });
    assert.deepEqual(pasos, []);
  });
}

test('lo enviado que no es JSON se rechaza', async (t) => {
  const { url } = await montarAsignacion(t);
  assert.deepEqual(await pedir(`${url}/people/${ID}/projects`, 'PUT', '{roto'), { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
});

test('si sus claves no se ponen al día, lo avisa sin deshacer la asignación', async (t) => {
  const { url } = await montarAsignacion(t, { problemas: ['la base no responde'] });
  assert.deepEqual(await pedir(`${url}/people/${ID}/projects`, 'PUT', { projects: [] }), { status: 200, body: { ok: true, warning: 'Hecho, pero sin su clave de poder en la base: la base no responde' } });
});

test('lo que rechaza la instancia llega con su estado y su motivo, sin tocar claves', async (t) => {
  const falla = Object.assign(new Error('Algún grupo ya no existe en la base: vuelve a abrirla.'), { status: 409 });
  const { url, pasos } = await montarAsignacion(t, { falla });
  assert.deepEqual(await pedir(`${url}/people/${ID}/projects`, 'PUT', { projects: [] }), { status: 409, body: { error: falla.message } });
  assert.deepEqual(pasos.map(([paso]) => paso), ['asignar']);
});
