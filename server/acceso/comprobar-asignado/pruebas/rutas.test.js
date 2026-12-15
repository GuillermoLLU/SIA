import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir, servirConSesion } from '../../../shared/pruebas/ayudantes.js';
import { rutaComprobarAsignado } from '../rutas.js';
import { ficheroCon } from './ayudantes.js';
import { FOTO, TOMADA } from './constantes.js';

test('con la foto, dice cuándo es y el vínculo del nombre: uno con su nombre o varios sin ellos', async (t) => {
  const url = await servirConSesion(t, rutaComprobarAsignado(ficheroCon(t, JSON.stringify(FOTO))));
  assert.deepEqual(await pedir(`${url}/users/remedy?name=${encodeURIComponent('Javier Varela González')}`, 'GET'), { status: 200, body: { taken: TOMADA, matches: 1, name: 'JAVIER VARELA GONZALEZ' } });
  assert.deepEqual(await pedir(`${url}/users/remedy?name=JAVIER%20VARELA`, 'GET'), { status: 200, body: { taken: TOMADA, matches: 2, name: null } });
});

test('sin foto cargada, lo dice sin vínculo', async (t) => {
  const url = await servirConSesion(t, rutaComprobarAsignado(ficheroCon(t)));
  assert.deepEqual(await pedir(`${url}/users/remedy?name=JAVIER%20VARELA`, 'GET'), { status: 200, body: { taken: null, matches: 0, name: null } });
});

test('sin nombre, vacío, solo con espacios o de más de 80 caracteres, 400 con el motivo y sin leer la foto', async (t) => {
  const url = await servirConSesion(t, rutaComprobarAsignado(ficheroCon(t, '{roto')));
  for (const consulta of ['', '?name=', '?name=%20%20%20', `?name=${'x'.repeat(81)}`]) {
    assert.deepEqual(await pedir(`${url}/users/remedy${consulta}`, 'GET'), { status: 400, body: { error: 'El nombre necesita de 1 a 80 caracteres.' } }, consulta);
  }
});

test('si la foto no se puede leer, error interno sin detalles', async (t) => {
  t.mock.method(console, 'error', () => {});
  const url = await servirConSesion(t, rutaComprobarAsignado(ficheroCon(t, '{roto')));
  assert.deepEqual(await pedir(`${url}/users/remedy?name=JAVIER%20VARELA`, 'GET'), { status: 500, body: { error: 'Error interno.' } });
});
