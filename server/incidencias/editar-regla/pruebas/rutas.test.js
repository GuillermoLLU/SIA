import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { REGLA_NUEVA } from '../../compartido/pruebas/constantes.js';
import { rutaEditarRegla } from '../rutas.js';

test('cambia la regla en la base, con el nombre limpio', async (t) => {
  const platform = plataformaFalsa({ platform_save_rule: REGLA_NUEVA });
  assert.deepEqual(await pedir(`${await servirComo(t, rutaEditarRegla(platform))}/rules/${REGLA_NUEVA}`, 'PUT', { name: ' Urgencias 2 ', criteria: ['age'] }), { status: 200, body: { id: REGLA_NUEVA } });
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_save_rule', { p_rule: REGLA_NUEVA, p_name: 'Urgencias 2', p_criteria: ['age'] }]]);
});

for (const [caso, regla, cuerpo, respuesta] of [['una regla que no es un id', 'no-es-uuid', { name: 'x', criteria: ['age'] }, { status: 404, body: { error: 'no encontrado' } }], ['sin criterios', REGLA_NUEVA, { name: 'x', criteria: [] }, { status: 400, body: { error: 'Añade al menos un criterio.' } }], ['un cuerpo vacío', REGLA_NUEVA, 'null', { status: 400, body: { error: 'Ponle un nombre a la regla.' } }]]) {
  test(`${caso}: no llega a la base`, async (t) => {
    const platform = plataformaFalsa();
    assert.deepEqual([await pedir(`${await servirComo(t, rutaEditarRegla(platform))}/rules/${regla}`, 'PUT', cuerpo), platform.llamadas], [respuesta, []]);
  });
}

test('si la base no la deja, dice por qué', async (t) => {
  const url = await servirComo(t, rutaEditarRegla(plataformaFalsa({ platform_save_rule: () => Promise.reject(Object.assign(new Error('Esa regla ya no existe.'), { status: 404 })) })));
  assert.deepEqual(await pedir(`${url}/rules/${REGLA_NUEVA}`, 'PUT', { name: 'x', criteria: ['age'] }), { status: 404, body: { error: 'Esa regla ya no existe.' } });
});
