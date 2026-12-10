import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaListarPersonas } from '../rutas.js';
import { pedir, servirConSesion } from '../../../shared/pruebas/ayudantes.js';
import { baseFalsa, caidaDeLaBase } from '../../compartido/pruebas/ayudantes.js';
import { QUIEN } from '../../../shared/pruebas/constantes.js';
import { EQUIPO } from './constantes.js';

test('da las personas de la base con el JWT de quien llama', async (t) => {
  const base = baseFalsa({ platform_list_users: EQUIPO });
  const url = await servirConSesion(t, rutaListarPersonas(base));
  assert.deepEqual(await pedir(`${url}/users`, 'GET'), { status: 200, body: { users: EQUIPO } });
  assert.deepEqual(base.llamadas, [[QUIEN.accessToken, 'platform_list_users', undefined]]);
});

test('si la base no responde, 503 con su motivo', async (t) => {
  const url = await servirConSesion(t, rutaListarPersonas(baseFalsa({ platform_list_users: caidaDeLaBase() })));
  assert.deepEqual(await pedir(`${url}/users`, 'GET'), { status: 503, body: { error: 'Sin conexión con la base de la instancia.' } });
});
