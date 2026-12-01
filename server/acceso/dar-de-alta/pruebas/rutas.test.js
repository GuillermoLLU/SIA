import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { caidaDeLaBase } from '../../compartido/pruebas/ayudantes.js';
import { QUIEN } from '../../../shared/pruebas/constantes.js';
import { montarAlta } from './ayudantes.js';
import { BIEN_CON_PROYECTO, NO_VALIDOS, NUEVA, VALIDOS } from './constantes.js';

for (const [alta, peticion, proyectos] of VALIDOS) {
  test(`da de alta con lo que llega, del mínimo al máximo, y pone sus claves al día: ${JSON.stringify(alta).slice(0, 60)}`, async (t) => {
    const { url, base, asignadas, sincronizadas } = await montarAlta(t);
    assert.deepEqual(await pedir(`${url}/users`, 'POST', alta), { status: 200, body: { user: NUEVA } });
    assert.deepEqual(base.llamadas, [[QUIEN.accessToken, 'sia-users create', { action: 'create', ...peticion }]]);
    assert.deepEqual(asignadas, proyectos.length ? [[QUIEN.accessToken, NUEVA.id, proyectos]] : []);
    assert.deepEqual(sincronizadas, [[QUIEN.accessToken, NUEVA.id]]);
  });
}

for (const [alta, error] of NO_VALIDOS) {
  test(`lo que no es un alta se rechaza con su motivo sin ir a la base: ${JSON.stringify(alta)?.slice(0, 60)}`, async (t) => {
    const { url, base, sincronizadas } = await montarAlta(t);
    assert.deepEqual(await pedir(`${url}/users`, 'POST', JSON.stringify(alta)), { status: 400, body: { error } });
    assert.deepEqual([base.llamadas, sincronizadas], [[], []]);
  });
}

test('lo enviado que no es JSON se rechaza', async (t) => {
  const { url } = await montarAlta(t);
  assert.deepEqual(await pedir(`${url}/users`, 'POST', '{roto'), { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
});

test('si no se pueden asignar sus proyectos, la persona queda dada de alta y lo avisa', async (t) => {
  const { url, sincronizadas } = await montarAlta(t, { fallaAsignar: new Error('la base no responde'), problemas: ['otra cosa'] });
  assert.deepEqual(await pedir(`${url}/users`, 'POST', BIEN_CON_PROYECTO), { status: 200, body: { user: NUEVA, warning: 'Creada, pero no se pudo asignar su conocimiento: la base no responde' } });
  assert.equal(sincronizadas.length, 1);
});

test('si sus claves no se ponen al día, lo avisa', async (t) => {
  const { url } = await montarAlta(t, { problemas: ['la base no responde'] });
  assert.deepEqual(await pedir(`${url}/users`, 'POST', BIEN_CON_PROYECTO), { status: 200, body: { user: NUEVA, warning: 'Hecho, pero sin su clave de poder en la base: la base no responde' } });
});

test('lo que rechaza la función llega con su estado y su motivo, sin asignar ni tocar claves; si no responde, 503', async (t) => {
  const repetido = Object.assign(new Error('Ya hay un usuario con ese email.'), { status: 409 });
  const { url, asignadas, sincronizadas } = await montarAlta(t, { respuestas: { 'sia-users create': repetido } });
  assert.deepEqual(await pedir(`${url}/users`, 'POST', BIEN_CON_PROYECTO), { status: 409, body: { error: 'Ya hay un usuario con ese email.' } });
  assert.deepEqual([asignadas, sincronizadas], [[], []]);
  const caida = await montarAlta(t, { respuestas: { 'sia-users create': caidaDeLaBase() } });
  assert.equal((await pedir(`${caida.url}/users`, 'POST', BIEN_CON_PROYECTO)).status, 503);
});
