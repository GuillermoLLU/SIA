import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLA_BASICA } from '../constantes-criterios.js';
import { cargarReglas, reglaPorId } from '../reglas.js';
import { plataformaFalsa } from './ayudantes.js';

test('las reglas vienen de la base, con la sesión de quien pregunta', async () => {
  const plataforma = plataformaFalsa({ platform_list_rules: [{ id: 'r-basica', name: 'Regla básica', criteria: ['recent'], builtin: true, kind: null }, { id: 'r-1', name: 'Urgencias', criteria: ['severity'], builtin: null, kind: null }, { id: 'r-2', name: 'Incidencias entrantes', criteria: [], builtin: false, kind: 'incoming' }] });
  assert.deepEqual(await cargarReglas(plataforma, 'jwt'), [{ id: 'r-basica', label: 'Regla básica', criteria: ['recent'], builtin: true, kind: null }, { id: 'r-1', label: 'Urgencias', criteria: ['severity'], builtin: false, kind: null }, { id: 'r-2', label: 'Incidencias entrantes', criteria: [], builtin: false, kind: 'incoming' }]);
  assert.deepEqual(plataforma.llamadas, [['jwt', 'platform_list_rules', undefined]]);
});

test('sin la básica en la base, va la de serie la primera', async () => {
  const reglas = await cargarReglas(plataformaFalsa({ platform_list_rules: [{ id: 'r-1', name: 'Urgencias', criteria: ['severity'], builtin: false }] }), 'jwt');
  assert.deepEqual(reglas.map(({ id }) => id), ['basic', 'r-1']);
  assert.equal(reglas[0], REGLA_BASICA);
});

for (const [pedida, dada] of [['r-1', 'r-1'], ['basic', 'r-basica'], [undefined, 'r-basica'], [null, 'r-basica'], ['nope', 'r-basica']]) {
  test(`pedida ${pedida}, se usa ${dada}`, () => assert.equal(reglaPorId([{ id: 'r-1', builtin: false }, { id: 'r-basica', builtin: true }], pedida).id, dada));
}
