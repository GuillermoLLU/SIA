import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { REGLA_NUEVA } from '../../compartido/pruebas/constantes.js';
import { rutaCrearRegla } from '../rutas.js';

test('crea la regla en la base, con el nombre limpio, y da su id', async (t) => {
  const platform = plataformaFalsa({ platform_save_rule: REGLA_NUEVA });
  assert.deepEqual(await pedir(await servirComo(t, rutaCrearRegla(platform)), 'POST', { name: '  Urgencias ', criteria: ['severity', 'age'] }), { status: 200, body: { id: REGLA_NUEVA } });
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_save_rule', { p_rule: null, p_name: 'Urgencias', p_criteria: ['severity', 'age'] }]]);
});

for (const [caso, cuerpo, respuesta] of [['sin nombre', { criteria: ['age'] }, { status: 400, body: { error: 'Ponle un nombre a la regla.' } }], ['un cuerpo vacío', 'null', { status: 400, body: { error: 'Ponle un nombre a la regla.' } }], ['un cuerpo que no es JSON', '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }]]) {
  test(`${caso}: no llega a la base`, async (t) => {
    const platform = plataformaFalsa();
    assert.deepEqual([await pedir(await servirComo(t, rutaCrearRegla(platform)), 'POST', cuerpo), platform.llamadas], [respuesta, []]);
  });
}

test('si la base no la deja, dice por qué', async (t) => {
  const url = await servirComo(t, rutaCrearRegla(plataformaFalsa({ platform_save_rule: () => Promise.reject(Object.assign(new Error('Ya hay una regla con ese nombre.'), { status: 409 })) })));
  assert.deepEqual(await pedir(url, 'POST', { name: 'x', criteria: ['age'] }), { status: 409, body: { error: 'Ya hay una regla con ese nombre.' } });
});
