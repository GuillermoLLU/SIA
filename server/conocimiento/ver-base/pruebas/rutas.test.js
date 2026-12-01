import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaVerBase } from '../rutas.js';
import { pedir, servirConSesion } from '../../../shared/pruebas/ayudantes.js';
import { QUIEN } from '../../../shared/pruebas/constantes.js';
import { BASE } from './constantes.js';

test('da la base de conocimiento de la instancia, con sus proyectos, leída con el JWT de quien llama', async (t) => {
  const leidas = [];
  const url = await servirConSesion(t, rutaVerBase(async (jwt) => {
    leidas.push(jwt);
    return BASE;
  }));
  assert.deepEqual(await pedir(`${url}/base`, 'GET'), { status: 200, body: { base: BASE } });
  assert.deepEqual(leidas, [QUIEN.accessToken]);
});

test('sin base en la instancia, la base es nula', async (t) => {
  const url = await servirConSesion(t, rutaVerBase(async () => null));
  assert.deepEqual(await pedir(`${url}/base`, 'GET'), { status: 200, body: { base: null } });
});

test('si la instancia no responde, 503 con su motivo', async (t) => {
  const url = await servirConSesion(t, rutaVerBase(async () => { throw Object.assign(new Error('Sin conexión con la base de la instancia.'), { status: 503 }); }));
  assert.deepEqual(await pedir(`${url}/base`, 'GET'), { status: 503, body: { error: 'Sin conexión con la base de la instancia.' } });
});
