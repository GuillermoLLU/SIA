import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montar } from './ayudantes.js';
import { BASE } from './constantes.js';

test('abre la base con sus tokens y su clave de poder en las cabeceras', () => {
  const { abrir, creados, buscar } = montar();
  abrir(BASE);
  assert.deepEqual(creados, [['https://x.supabase.co', 'publica', { global: { fetch: buscar, headers: { 'x-sia-tokens': 't1,t2', 'x-sia-power': 'poder' } } }]]);
});

test('sin tokens ni clave de poder, sin cabeceras', () => {
  const { abrir, creados } = montar();
  abrir({ ...BASE, tokens: [], powerKey: '' });
  assert.deepEqual(creados[0][2].global.headers, {});
});

test('la misma conexión da el mismo cliente', () => {
  const { abrir } = montar();
  assert.equal(abrir(BASE), abrir({ ...BASE, id: 'otra', name: 'Otra' }));
});

for (const cambio of [{ url: 'https://y.supabase.co' }, { key: 'otra' }, { tokens: ['t1'] }, { powerKey: 'otra' }]) {
  test(`otra conexión, otro cliente: ${JSON.stringify(cambio)}`, () => {
    const { abrir } = montar();
    assert.notEqual(abrir(BASE), abrir({ ...BASE, ...cambio }));
  });
}
