import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaListarVisibilidades } from '../rutas.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { baseDeTablasFalsa, servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { BASE_CON_SKILLS, BASE_DE_QUIEN_LLAMA, HUELLA_SGA, NO_LABORATORIO, SOLO_LAB, SOLO_LECTURA } from '../../compartido/pruebas/constantes.js';

test('da los proyectos de quien llama por nombre, cada uno con su huella y nunca con su token', async (t) => {
  const { db } = baseDeTablasFalsa(t, BASE_CON_SKILLS.tablas);
  const url = await servirConContexto(t, rutaListarVisibilidades, { db, base: BASE_DE_QUIEN_LLAMA, perms: SOLO_LAB });
  const { status, body } = await pedir(`${url}/groups`, 'GET');
  assert.deepEqual([status, body.map(({ name }) => name), body[0]], [200, ['SGA', 'SISU'], { id: HUELLA_SGA, name: 'SGA' }]);
});

test('sin proyectos, ninguno', async (t) => {
  const { db } = baseDeTablasFalsa(t, BASE_CON_SKILLS.tablas);
  const url = await servirConContexto(t, rutaListarVisibilidades, { db, base: { ...BASE_DE_QUIEN_LLAMA, tokens: [] }, perms: SOLO_LAB });
  assert.deepEqual(await pedir(`${url}/groups`, 'GET'), { status: 200, body: [] });
});

for (const perms of [SOLO_LECTURA, null]) {
  test(`sin el Laboratorio en la clave de poder, 403: ${JSON.stringify(perms)}`, async (t) => {
    const { db } = baseDeTablasFalsa(t, BASE_CON_SKILLS.tablas);
    const url = await servirConContexto(t, rutaListarVisibilidades, { db, base: BASE_DE_QUIEN_LLAMA, perms });
    assert.deepEqual(await pedir(`${url}/groups`, 'GET'), { status: 403, body: { error: NO_LABORATORIO } });
  });
}

test('si la base no deja leerlos, 500 con su motivo', async (t) => {
  const { db } = baseDeTablasFalsa(t, BASE_CON_SKILLS.tablas, [['GET', 'access_groups']]);
  const url = await servirConContexto(t, rutaListarVisibilidades, { db, base: BASE_DE_QUIEN_LLAMA, perms: SOLO_LAB });
  assert.deepEqual(await pedir(`${url}/groups`, 'GET'), { status: 500, body: { error: 'GET access_groups: la base no deja' } });
});
