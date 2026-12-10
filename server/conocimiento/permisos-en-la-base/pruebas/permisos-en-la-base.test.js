import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearPermisosEnLaBase } from '../permisos-en-la-base.js';
import { ANA, BASE } from './constantes.js';

test('lo que abre la clave de poder de la base', async () => {
  const pedidas = [];
  const permisos = crearPermisosEnLaBase(async (base) => { pedidas.push(base); return { me: ANA }; });
  assert.deepEqual([await permisos(BASE), pedidas], [{ name: 'Ana', owner: false, lab: true, admin: false, links: false }, [BASE]]);
});

for (const base of [null, undefined, { ...BASE, powerKey: '' }]) {
  test(`sin base o sin clave de poder no abre nada y no pregunta: ${JSON.stringify(base)}`, async () => {
    const pedidas = [];
    assert.deepEqual([await crearPermisosEnLaBase(async () => { pedidas.push(1); return { me: ANA }; })(base), pedidas], [null, []]);
  });
}

for (const estado of [null, {}, { me: null }]) {
  test(`una clave que la base no conoce no abre nada: ${JSON.stringify(estado)}`, async () => {
    assert.equal(await crearPermisosEnLaBase(async () => estado)(BASE), null);
  });
}
