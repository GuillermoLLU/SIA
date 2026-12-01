import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaListarReglas } from '../rutas.js';
import { pedir, servirConSesion } from '../../../shared/pruebas/ayudantes.js';
import { baseFalsa, caidaDeLaBase } from '../../compartido/pruebas/ayudantes.js';
import { QUIEN } from '../../../shared/pruebas/constantes.js';

test('las reglas de la base, en breve (id, nombre y si es la de serie), con el JWT de quien llama', async (t) => {
  const base = baseFalsa({ platform_list_rules: [{ id: 'r-b', name: 'Regla básica', criteria: ['age'], builtin: true }, { id: 'r-u', name: 'Urgencias', criteria: ['severity'], builtin: null }] });
  const url = await servirConSesion(t, rutaListarReglas(base));
  assert.deepEqual(await pedir(`${url}/rules`, 'GET'), { status: 200, body: { rules: [{ id: 'r-b', label: 'Regla básica', builtin: true }, { id: 'r-u', label: 'Urgencias', builtin: false }] } });
  assert.deepEqual(base.llamadas, [[QUIEN.accessToken, 'platform_list_rules', undefined]]);
});

for (const filas of [[], [{ id: 'r-u', name: 'Urgencias', builtin: false }]]) {
  test(`si la base aún no tiene la básica, va la de serie la primera: ${filas.length} reglas`, async (t) => {
    const url = await servirConSesion(t, rutaListarReglas(baseFalsa({ platform_list_rules: filas })));
    const { body } = await pedir(`${url}/rules`, 'GET');
    assert.deepEqual(body.rules, [{ id: 'basic', label: 'Regla básica', builtin: true }, ...filas.map(({ id, name }) => ({ id, label: name, builtin: false }))]);
  });
}

test('si la base no responde, 503', async (t) => {
  const url = await servirConSesion(t, rutaListarReglas(baseFalsa({ platform_list_rules: caidaDeLaBase() })));
  assert.equal((await pedir(`${url}/rules`, 'GET')).status, 503);
});
